import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';

import {
  pickProductImage,
  startImageProcessing,
  getImageJobStatus,
  getImageJobResult,
  ImageJob,
} from '@/features/image-studio/image-studio-api';
import {
  getBackgrounds,
  Background,
  BackgroundCategory,
} from '@/features/image-studio/background-api';
import type { ImagePickerAsset } from 'expo-image-picker';

const CATEGORIES: {
  id: BackgroundCategory;
  label: string;
}[] = [
  { id: 'clean', label: 'Clean Studio' },
  { id: 'creative', label: 'Creative Studio' },
  { id: 'lifestyle', label: 'Lifestyle' },
];

export default function ImageStudioScreen() {
  const params = useLocalSearchParams<{
    photoUri?: string;
    fileName?: string;
    mimeType?: string;
    width?: string;
    height?: string;
  }>();

  const [image, setImage] = useState<ImagePickerAsset | null>(null);
  const [backgrounds, setBackgrounds] = useState<
    Record<BackgroundCategory, Background[]>
  >({
    clean: [],
    creative: [],
    lifestyle: [],
  });
  const [category, setCategory] = useState<BackgroundCategory>('clean');
  const [selectedBackground, setSelectedBackground] = useState<string | null>(null);
  const [loadingBackgrounds, setLoadingBackgrounds] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [job, setJob] = useState<ImageJob | null>(null);
  const [error, setError] = useState('');

  // Generated image states.
  const [resultUri, setResultUri] = useState<string | null>(null);
  const [resultLoading, setResultLoading] = useState(false);
  const [savingImage, setSavingImage] = useState(false);
  const [sharingImage, setSharingImage] = useState(false);

  // Seed photo when arriving from Take a Photo.
  useEffect(() => {
    if (!params.photoUri) return;

       const seededAsset: ImagePickerAsset = {
      uri: params.photoUri,
      fileName: params.fileName ?? 'camera-photo.jpg',
      mimeType: params.mimeType ?? 'image/jpeg',
      width: Number(params.width) || 0,
      height: Number(params.height) || 0,
      assetId: null,
      base64: null,
      duration: null,
      exif: null,
      type: 'image',
    };

    setImage(seededAsset);
    setJob(null);
    setResultUri(null);
    setError('');
  }, [params.photoUri, params.fileName, params.mimeType, params.width, params.height]);

  // Load available backgrounds.
  useEffect(() => {
    async function loadBackgrounds() {
      try {
        const data = await getBackgrounds();
        setBackgrounds(data);

        if (data.clean.length > 0) {
          setSelectedBackground(data.clean[0].id);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not load backgrounds.'
        );
      } finally {
        setLoadingBackgrounds(false);
      }
    }

    loadBackgrounds();
  }, []);

  // Poll the backend while processing is active.
  useEffect(() => {
    if (
      !job?.job_id ||
      job.status === 'completed' ||
      job.status === 'failed'
    ) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const updatedJob = await getImageJobStatus(job.job_id);
        setJob(updatedJob);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not check processing status.'
        );
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [job]);

  // Retrieve the generated image when processing completes.
  useEffect(() => {
    if (!job?.job_id || job.status !== 'completed' || resultUri) {
      return;
    }

    let cancelled = false;

    async function loadResult() {
      try {
        setResultLoading(true);
        setError('');

        const uri = await getImageJobResult(job!.job_id);
        if (!cancelled) {
          setResultUri(uri);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load generated image.'
          );
        }
      } finally {
        if (!cancelled) {
          setResultLoading(false);
        }
      }
    }

    loadResult();

    return () => {
      cancelled = true;
    };
  }, [job?.job_id, job?.status, resultUri]);

  async function handlePickImage() {
    try {
      setError('');
      const selected = await pickProductImage();
      if (selected) {
        setImage(selected);
        setJob(null);
        setResultUri(null);
      }
    } catch (err) {
      Alert.alert(
        'Image selection failed',
        err instanceof Error ? err.message : 'Please try again.'
      );
    }
  }

  async function handleTakePhoto() {
    try {
      setError('');
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Allow camera access to take a product photo.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.9,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets[0]) {
        setImage(result.assets[0]);
        setJob(null);
        setResultUri(null);
      }
    } catch (err) {
      Alert.alert(
        'Camera failed',
        err instanceof Error ? err.message : 'Please try again.'
      );
    }
  }

  async function handleGenerate() {
    if (!image || !selectedBackground) {
      Alert.alert(
        'Missing information',
        'Select a product photo and a background first.'
      );
      return;
    }

    try {
      setError('');
      setUploading(true);
      setJob(null);
      setResultUri(null);

      const result = await startImageProcessing(image, {
        background_id: selectedBackground,
      });

      setJob(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Image processing could not start.'
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload() {
    if (!resultUri) return;

    try {
      setSavingImage(true);
      const permission = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Allow photo library access to save your catalogue image.'
        );
        return;
      }

      await MediaLibrary.saveToLibraryAsync(resultUri);
      Alert.alert(
        'Image saved',
        'Your catalogue image has been saved to your gallery.'
      );
    } catch (err) {
      Alert.alert(
        'Download failed',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setSavingImage(false);
    }
  }

  async function handleShare() {
    if (!resultUri) return;

    try {
      setSharingImage(true);
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert(
          'Sharing unavailable',
          'Sharing is not available on this device.'
        );
        return;
      }

      await Sharing.shareAsync(resultUri, {
        mimeType: 'image/png',
        dialogTitle: 'Share your catalogue image',
        UTI: 'public.png',
      });
    } catch (err) {
      Alert.alert(
        'Sharing failed',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setSharingImage(false);
    }
  }

  const currentBackgrounds = backgrounds[category];
  const isProcessing =
    uploading ||
    job?.status === 'queued' ||
    job?.status === 'processing';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>AI Image Studio</Text>
      <Text style={styles.subtitle}>
        Create professional catalogue photographs of your handmade products.
      </Text>

      <Text style={styles.sectionTitle}>1. Select product photo</Text>

      <Pressable
        style={styles.uploadBox}
        onPress={handlePickImage}
        disabled={isProcessing}
      >
        {image ? (
          <Image
            source={{ uri: image.uri }}
            style={styles.preview}
            resizeMode="contain"
          />
        ) : (
          <>
            <Text style={styles.uploadIcon}>＋</Text>
            <Text style={styles.uploadText}>Choose photo from gallery</Text>
            <Text style={styles.hint}>
              Select a clear photograph of your product.
            </Text>
          </>
        )}
      </Pressable>

      <View style={styles.photoActionRow}>
        <Pressable
          style={[styles.secondaryButton, isProcessing && styles.disabledButton]}
          onPress={handlePickImage}
          disabled={isProcessing}
        >
          <Text style={styles.secondaryButtonText}>
            {image ? 'Change from gallery' : 'Gallery'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.secondaryButton, isProcessing && styles.disabledButton]}
          onPress={handleTakePhoto}
          disabled={isProcessing}
        >
          <Text style={styles.secondaryButtonText}>
            {image ? 'Retake photo' : 'Take photo'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>2. Choose background style</Text>

      <View style={styles.categoryRow}>
        {CATEGORIES.map((item) => (
          <Pressable
            key={item.id}
            style={[
              styles.categoryButton,
              category === item.id && styles.activeCategory,
            ]}
            disabled={isProcessing}
            onPress={() => {
              setCategory(item.id);
              setSelectedBackground(backgrounds[item.id][0]?.id ?? null);
              setJob(null);
              setResultUri(null);
              setError('');
            }}
          >
            <Text
              style={[
                styles.categoryText,
                category === item.id && styles.activeCategoryText,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>3. Select a background</Text>

      {loadingBackgrounds ? (
        <ActivityIndicator color="#28634D" />
      ) : currentBackgrounds.length === 0 ? (
        <Text style={styles.hint}>No backgrounds available in this category.</Text>
      ) : (
        <View style={styles.backgroundList}>
          {currentBackgrounds.map((background) => (
            <Pressable
              key={background.id}
              style={[
                styles.backgroundCard,
                selectedBackground === background.id && styles.selectedBackground,
              ]}
              disabled={isProcessing}
              onPress={() => {
                setSelectedBackground(background.id);
                setJob(null);
                setResultUri(null);
                setError('');
              }}
            >
              <View style={styles.backgroundInfo}>
                <Text style={styles.backgroundName}>{background.name}</Text>
                <Text style={styles.backgroundDescription}>
                  {background.description}
                </Text>
                <Text style={styles.suitableFor}>
                  Suitable for: {background.suitable_for.join(', ')}
                </Text>
              </View>
              <Text style={styles.selectionMark}>
                {selectedBackground === background.id ? '✓' : '○'}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <Pressable
        style={[
          styles.generateButton,
          (isProcessing || loadingBackgrounds) && styles.disabledButton,
        ]}
        onPress={handleGenerate}
        disabled={
          isProcessing ||
          loadingBackgrounds ||
          !image ||
          !selectedBackground
        }
      >
        {uploading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.generateText}>✨ Generate catalogue image</Text>
        )}
      </Pressable>

      {job && (
        <View style={styles.statusBox}>
          <Text style={styles.statusTitle}>Processing status</Text>
          <Text style={styles.statusText}>
            {job.status === 'queued' && 'Your image is in the queue.'}
            {job.status === 'processing' && 'Enhancing your product photo...'}
            {job.status === 'completed' && 'Processing completed successfully.'}
            {job.status === 'failed' && 'Image processing failed.'}
          </Text>
          {isProcessing && (
            <ActivityIndicator color="#28634D" style={styles.statusLoader} />
          )}
          {job.status === 'failed' && (
            <Text style={styles.errorText}>
              {job.error || 'Please try again.'}
            </Text>
          )}
        </View>
      )}

      {job?.status === 'completed' && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Your catalogue image</Text>
          {resultLoading ? (
            <ActivityIndicator
              size="large"
              color="#28634D"
              style={styles.resultLoader}
            />
          ) : resultUri ? (
            <>
              <Image
                source={{ uri: resultUri }}
                style={styles.resultPreview}
                resizeMode="contain"
              />
              <View style={styles.actionRow}>
                <Pressable
                  style={[styles.downloadButton, savingImage && styles.disabledButton]}
                  onPress={handleDownload}
                  disabled={savingImage || sharingImage}
                >
                  {savingImage ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.actionButtonText}>↓ Download</Text>
                  )}
                </Pressable>
                <Pressable
                  style={[styles.shareButton, sharingImage && styles.disabledButton]}
                  onPress={handleShare}
                  disabled={sharingImage || savingImage}
                >
                  {sharingImage ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.actionButtonText}>↗ Share</Text>
                  )}
                </Pressable>
              </View>
            </>
          ) : (
            <Text style={styles.hint}>
              Could not load your generated image. Check the error below and try again.
            </Text>
          )}
        </View>
      )}

      {error !== '' && <Text style={styles.errorText}>{error}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6EF' },
  content: { padding: 20, paddingBottom: 45 },
  title: { fontSize: 27, fontWeight: 'bold', color: '#28634D' },
  subtitle: { fontSize: 14, color: '#858176', marginTop: 8, lineHeight: 21 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#28634D',
    marginTop: 28,
    marginBottom: 13,
  },
  uploadBox: {
    minHeight: 190,
    borderWidth: 1.5,
    borderColor: '#C9C5B8',
    borderStyle: 'dashed',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#FFFFFF',
  },
  uploadIcon: { fontSize: 36, color: '#28634D' },
  uploadText: { fontSize: 15, fontWeight: '600', color: '#28634D', marginTop: 8 },
  hint: { fontSize: 12, color: '#858176', marginTop: 8, lineHeight: 18 },
  preview: { width: '100%', height: 220 },
  photoActionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  secondaryButton: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#28634D',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  secondaryButtonText: { color: '#28634D', fontSize: 13, fontWeight: '600' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryButton: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: '#E9E6DC',
  },
  activeCategory: { backgroundColor: '#28634D' },
  categoryText: { color: '#5F625A', fontSize: 12, fontWeight: '600' },
  activeCategoryText: { color: '#FFFFFF' },
  backgroundList: { gap: 10 },
  backgroundCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0DDD3',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedBackground: { borderColor: '#28634D', borderWidth: 2 },
  backgroundInfo: { flex: 1 },
  backgroundName: { fontSize: 15, fontWeight: 'bold', color: '#333333' },
  backgroundDescription: { fontSize: 12, color: '#777777', marginTop: 4 },
  suitableFor: { fontSize: 11, color: '#858176', marginTop: 6 },
  selectionMark: { fontSize: 22, color: '#28634D', marginLeft: 10 },
  generateButton: {
    backgroundColor: '#28634D',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  disabledButton: { opacity: 0.5 },
  generateText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  statusBox: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#E9E6DC',
    borderRadius: 10,
  },
  statusTitle: { fontWeight: 'bold', color: '#28634D', fontSize: 15 },
  statusText: { color: '#555555', marginTop: 8, fontSize: 13 },
  statusLoader: { marginTop: 12 },
  errorText: { color: '#B42318', marginTop: 12, fontSize: 13 },
  resultContainer: {
    marginTop: 25,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E0DDD3',
  },
  resultTitle: { fontSize: 19, fontWeight: 'bold', color: '#28634D', marginBottom: 15 },
  resultLoader: { marginVertical: 30 },
  resultPreview: {
    width: '100%',
    height: 300,
    backgroundColor: '#F8F6EF',
    borderRadius: 10,
  },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  downloadButton: {
    flex: 1,
    backgroundColor: '#28634D',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  shareButton: {
    flex: 1,
    backgroundColor: '#B17A42',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
});

//D's code
// import { useEffect, useState } from 'react';

// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   Pressable,
//   Image,
//   ActivityIndicator,
//   Alert,
// } from 'react-native';

// import * as ImagePicker from 'expo-image-picker';
// import * as MediaLibrary from 'expo-media-library/legacy';
// import * as Sharing from 'expo-sharing';

// import {
//   pickProductImage,
//   startImageProcessing,
//   getImageJobStatus,
//   getImageJobResult,
//   ImageJob,
// } from '@/features/image-studio/image-studio-api';

// import {
//   getBackgrounds,
//   Background,
//   BackgroundCategory,
// } from '@/features/image-studio/background-api';

// import type { ImagePickerAsset } from 'expo-image-picker';

// const CATEGORIES: {
//   id: BackgroundCategory;
//   label: string;
// }[] = [
//   { id: 'clean', label: 'Clean Studio' },
//   { id: 'creative', label: 'Creative Studio' },
//   { id: 'lifestyle', label: 'Lifestyle' },
// ];

// export default function ImageStudioScreen() {
//   const [image, setImage] = useState<ImagePickerAsset | null>(null);

//   const [backgrounds, setBackgrounds] = useState<
//     Record<BackgroundCategory, Background[]>
//   >({
//     clean: [],
//     creative: [],
//     lifestyle: [],
//   });

//   const [category, setCategory] =
//     useState<BackgroundCategory>('clean');

//   const [selectedBackground, setSelectedBackground] =
//     useState<string | null>(null);

//   const [loadingBackgrounds, setLoadingBackgrounds] =
//     useState(true);

//   const [uploading, setUploading] = useState(false);

//   const [job, setJob] = useState<ImageJob | null>(null);

//   const [error, setError] = useState('');

//   // Generated image states.
//   const [resultUri, setResultUri] = useState<string | null>(null);
//   const [resultLoading, setResultLoading] = useState(false);
//   const [savingImage, setSavingImage] = useState(false);
//   const [sharingImage, setSharingImage] = useState(false);

//   // Load available backgrounds.
//   useEffect(() => {
//     async function loadBackgrounds() {
//       try {
//         const data = await getBackgrounds();

//         setBackgrounds(data);

//         if (data.clean.length > 0) {
//           setSelectedBackground(data.clean[0].id);
//         }
//       } catch (err) {
//         setError(
//           err instanceof Error
//             ? err.message
//             : 'Could not load backgrounds.'
//         );
//       } finally {
//         setLoadingBackgrounds(false);
//       }
//     }

//     loadBackgrounds();
//   }, []);

//   // Poll the backend while processing is active.
//   useEffect(() => {
//     if (
//       !job?.job_id ||
//       job.status === 'completed' ||
//       job.status === 'failed'
//     ) {
//       return;
//     }

//     const timer = setTimeout(async () => {
//       try {
//         const updatedJob = await getImageJobStatus(job.job_id);
//         setJob(updatedJob);
//       } catch (err) {
//         setError(
//           err instanceof Error
//             ? err.message
//             : 'Could not check processing status.'
//         );
//       }
//     }, 2000);

//     return () => clearTimeout(timer);
//   }, [job]);

//   // Retrieve the generated image when processing completes.
//   useEffect(() => {
//     if (
//       !job?.job_id ||
//       job.status !== 'completed' ||
//       resultUri
//     ) {
//       return;
//     }

//     let cancelled = false;

//     async function loadResult() {
//       try {
//         setResultLoading(true);
//         setError('');

//         const uri = await getImageJobResult(job!.job_id);

//         if (!cancelled) {
//           setResultUri(uri);
//         }
//       } catch (err) {
//         if (!cancelled) {
//           setError(
//             err instanceof Error
//               ? err.message
//               : 'Could not load generated image.'
//           );
//         }
//       } finally {
//         if (!cancelled) {
//           setResultLoading(false);
//         }
//       }
//     }

//     loadResult();

//     return () => {
//       cancelled = true;
//     };
//   }, [job?.job_id, job?.status, resultUri]);

//   // Select a product photo from gallery.
//   async function handlePickImage() {
//     try {
//       setError('');

//       const selected = await pickProductImage();

//       if (selected) {
//         setImage(selected);
//         setJob(null);
//         setResultUri(null);
//       }
//     } catch (err) {
//       Alert.alert(
//         'Image selection failed',
//         err instanceof Error
//           ? err.message
//           : 'Please try again.'
//       );
//     }
//   }

//   // Capture a product photo using the camera.
//   async function handleTakePhoto() {
//     try {
//       setError('');

//       const permission =
//         await ImagePicker.requestCameraPermissionsAsync();

//       if (!permission.granted) {
//         Alert.alert(
//           'Permission required',
//           'Allow camera access to take a product photo.'
//         );
//         return;
//       }

//       const result = await ImagePicker.launchCameraAsync({
//         mediaTypes: ['images'],
//         quality: 0.9,
//         allowsEditing: false,
//       });

//       if (!result.canceled && result.assets[0]) {
//         setImage(result.assets[0]);
//         setJob(null);
//         setResultUri(null);
//       }
//     } catch (err) {
//       Alert.alert(
//         'Camera failed',
//         err instanceof Error
//           ? err.message
//           : 'Please try again.'
//       );
//     }
//   }

//   // Generate catalogue image.
//   async function handleGenerate() {
//     if (!image || !selectedBackground) {
//       Alert.alert(
//         'Missing information',
//         'Select a product photo and a background first.'
//       );
//       return;
//     }

//     try {
//       setError('');
//       setUploading(true);
//       setJob(null);
//       setResultUri(null);

//       const result = await startImageProcessing(image, {
//         background_id: selectedBackground,
//       });

//       setJob(result);
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : 'Image processing could not start.'
//       );
//     } finally {
//       setUploading(false);
//     }
//   }

//   // Save generated image to the phone gallery.
//   async function handleDownload() {
//     if (!resultUri) return;

//     try {
//       setSavingImage(true);

//       const permission =
//         await MediaLibrary.requestPermissionsAsync(
//           false,
//           ['photo']
//         );

//       if (!permission.granted) {
//         Alert.alert(
//           'Permission required',
//           'Allow photo library access to save your catalogue image.'
//         );
//         return;
//       }

//       await MediaLibrary.saveToLibraryAsync(resultUri);

//       Alert.alert(
//         'Image saved',
//         'Your catalogue image has been saved to your gallery.'
//       );
//     } catch (err) {
//       Alert.alert(
//         'Download failed',
//         err instanceof Error
//           ? err.message
//           : 'Please try again.'
//       );
//     } finally {
//       setSavingImage(false);
//     }
//   }

//   // Share generated image using the phone's native share menu.
//   async function handleShare() {
//     if (!resultUri) return;

//     try {
//       setSharingImage(true);

//       const available = await Sharing.isAvailableAsync();

//       if (!available) {
//         Alert.alert(
//           'Sharing unavailable',
//           'Sharing is not available on this device.'
//         );
//         return;
//       }

//       await Sharing.shareAsync(resultUri, {
//         mimeType: 'image/png',
//         dialogTitle: 'Share your catalogue image',
//         UTI: 'public.png',
//       });
//     } catch (err) {
//       Alert.alert(
//         'Sharing failed',
//         err instanceof Error
//           ? err.message
//           : 'Please try again.'
//       );
//     } finally {
//       setSharingImage(false);
//     }
//   }

//   const currentBackgrounds = backgrounds[category];

//   const isProcessing =
//     uploading ||
//     job?.status === 'queued' ||
//     job?.status === 'processing';

//   return (
//     <ScrollView
//       style={styles.container}
//       contentContainerStyle={styles.content}
//     >
//       <Text style={styles.title}>AI Image Studio</Text>

//       <Text style={styles.subtitle}>
//         Create professional catalogue photographs
//         of your handmade products.
//       </Text>

//       {/* Image selection */}
//       <Text style={styles.sectionTitle}>
//         1. Select product photo
//       </Text>

//       <Pressable
//         style={styles.uploadBox}
//         onPress={handlePickImage}
//         disabled={isProcessing}
//       >
//         {image ? (
//           <Image
//             source={{ uri: image.uri }}
//             style={styles.preview}
//             resizeMode="contain"
//           />
//         ) : (
//           <>
//             <Text style={styles.uploadIcon}>＋</Text>

//             <Text style={styles.uploadText}>
//               Choose photo from gallery
//             </Text>

//             <Text style={styles.hint}>
//               Select a clear photograph of your product.
//             </Text>
//           </>
//         )}
//       </Pressable>

//       <View style={styles.photoActionRow}>
//         <Pressable
//           style={[
//             styles.secondaryButton,
//             isProcessing && styles.disabledButton,
//           ]}
//           onPress={handlePickImage}
//           disabled={isProcessing}
//         >
//           <Text style={styles.secondaryButtonText}>
//             {image ? 'Change from gallery' : 'Gallery'}
//           </Text>
//         </Pressable>

//         <Pressable
//           style={[
//             styles.secondaryButton,
//             isProcessing && styles.disabledButton,
//           ]}
//           onPress={handleTakePhoto}
//           disabled={isProcessing}
//         >
//           <Text style={styles.secondaryButtonText}>
//             {image ? 'Retake photo' : 'Take photo'}
//           </Text>
//         </Pressable>
//       </View>

//       {/* Category selection */}
//       <Text style={styles.sectionTitle}>
//         2. Choose background style
//       </Text>

//       <View style={styles.categoryRow}>
//         {CATEGORIES.map((item) => (
//           <Pressable
//             key={item.id}
//             style={[
//               styles.categoryButton,
//               category === item.id && styles.activeCategory,
//             ]}
//             disabled={isProcessing}
//             onPress={() => {
//               setCategory(item.id);

//               setSelectedBackground(
//                 backgrounds[item.id][0]?.id ?? null
//               );

//               setJob(null);
//               setResultUri(null);
//               setError('');
//             }}
//           >
//             <Text
//               style={[
//                 styles.categoryText,
//                 category === item.id &&
//                   styles.activeCategoryText,
//               ]}
//             >
//               {item.label}
//             </Text>
//           </Pressable>
//         ))}
//       </View>

//       {/* Background selection */}
//       <Text style={styles.sectionTitle}>
//         3. Select a background
//       </Text>

//       {loadingBackgrounds ? (
//         <ActivityIndicator color="#28634D" />
//       ) : currentBackgrounds.length === 0 ? (
//         <Text style={styles.hint}>
//           No backgrounds available in this category.
//         </Text>
//       ) : (
//         <View style={styles.backgroundList}>
//           {currentBackgrounds.map((background) => (
//             <Pressable
//               key={background.id}
//               style={[
//                 styles.backgroundCard,
//                 selectedBackground === background.id &&
//                   styles.selectedBackground,
//               ]}
//               disabled={isProcessing}
//               onPress={() => {
//                 setSelectedBackground(background.id);
//                 setJob(null);
//                 setResultUri(null);
//                 setError('');
//               }}
//             >
//               <View style={styles.backgroundInfo}>
//                 <Text style={styles.backgroundName}>
//                   {background.name}
//                 </Text>

//                 <Text style={styles.backgroundDescription}>
//                   {background.description}
//                 </Text>

//                 <Text style={styles.suitableFor}>
//                   Suitable for:{' '}
//                   {background.suitable_for.join(', ')}
//                 </Text>
//               </View>

//               <Text style={styles.selectionMark}>
//                 {selectedBackground === background.id
//                   ? '✓'
//                   : '○'}
//               </Text>
//             </Pressable>
//           ))}
//         </View>
//       )}

//       {/* Generate */}
//       <Pressable
//         style={[
//           styles.generateButton,
//           (isProcessing || loadingBackgrounds) &&
//             styles.disabledButton,
//         ]}
//         onPress={handleGenerate}
//         disabled={
//           isProcessing ||
//           loadingBackgrounds ||
//           !image ||
//           !selectedBackground
//         }
//       >
//         {uploading ? (
//           <ActivityIndicator color="#FFFFFF" />
//         ) : (
//           <Text style={styles.generateText}>
//             ✨ Generate catalogue image
//           </Text>
//         )}
//       </Pressable>

//       {/* Processing status */}
//       {job && (
//         <View style={styles.statusBox}>
//           <Text style={styles.statusTitle}>
//             Processing status
//           </Text>

//           <Text style={styles.statusText}>
//             {job.status === 'queued' &&
//               'Your image is in the queue.'}

//             {job.status === 'processing' &&
//               'Enhancing your product photo...'}

//             {job.status === 'completed' &&
//               'Processing completed successfully.'}

//             {job.status === 'failed' &&
//               'Image processing failed.'}
//           </Text>

//           {isProcessing && (
//             <ActivityIndicator
//               color="#28634D"
//               style={styles.statusLoader}
//             />
//           )}

//           {job.status === 'failed' && (
//             <Text style={styles.errorText}>
//               {job.error || 'Please try again.'}
//             </Text>
//           )}
//         </View>
//       )}

//       {/* Generated catalogue image */}
//       {job?.status === 'completed' && (
//         <View style={styles.resultContainer}>
//           <Text style={styles.resultTitle}>
//             Your catalogue image
//           </Text>

//           {resultLoading ? (
//             <ActivityIndicator
//               size="large"
//               color="#28634D"
//               style={styles.resultLoader}
//             />
//           ) : resultUri ? (
//             <>
//               <Image
//                 source={{ uri: resultUri }}
//                 style={styles.resultPreview}
//                 resizeMode="contain"
//               />

//               <View style={styles.actionRow}>
//                 <Pressable
//                   style={[
//                     styles.downloadButton,
//                     savingImage && styles.disabledButton,
//                   ]}
//                   onPress={handleDownload}
//                   disabled={savingImage || sharingImage}
//                 >
//                   {savingImage ? (
//                     <ActivityIndicator color="#FFFFFF" />
//                   ) : (
//                     <Text style={styles.actionButtonText}>
//                       ↓ Download
//                     </Text>
//                   )}
//                 </Pressable>

//                 <Pressable
//                   style={[
//                     styles.shareButton,
//                     sharingImage && styles.disabledButton,
//                   ]}
//                   onPress={handleShare}
//                   disabled={sharingImage || savingImage}
//                 >
//                   {sharingImage ? (
//                     <ActivityIndicator color="#FFFFFF" />
//                   ) : (
//                     <Text style={styles.actionButtonText}>
//                       ↗ Share
//                     </Text>
//                   )}
//                 </Pressable>
//               </View>
//             </>
//           ) : (
//             <Text style={styles.hint}>
//               Could not load your generated image.
//               Check the error below and try again.
//             </Text>
//           )}
//         </View>
//       )}

//       {/* Error messages */}
//       {error !== '' && (
//         <Text style={styles.errorText}>{error}</Text>
//       )}
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F8F6EF',
//   },

//   content: {
//     padding: 20,
//     paddingBottom: 45,
//   },

//   title: {
//     fontSize: 27,
//     fontWeight: 'bold',
//     color: '#28634D',
//   },

//   subtitle: {
//     fontSize: 14,
//     color: '#858176',
//     marginTop: 8,
//     lineHeight: 21,
//   },

//   sectionTitle: {
//     fontSize: 17,
//     fontWeight: 'bold',
//     color: '#28634D',
//     marginTop: 28,
//     marginBottom: 13,
//   },

//   uploadBox: {
//     minHeight: 190,
//     borderWidth: 1.5,
//     borderColor: '#C9C5B8',
//     borderStyle: 'dashed',
//     borderRadius: 14,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: '#FFFFFF',
//   },

//   uploadIcon: {
//     fontSize: 36,
//     color: '#28634D',
//   },

//   uploadText: {
//     fontSize: 15,
//     fontWeight: '600',
//     color: '#28634D',
//     marginTop: 8,
//   },

//   hint: {
//     fontSize: 12,
//     color: '#858176',
//     marginTop: 8,
//     lineHeight: 18,
//   },

//   preview: {
//     width: '100%',
//     height: 220,
//   },

//   photoActionRow: {
//     flexDirection: 'row',
//     gap: 10,
//     marginTop: 12,
//   },

//   secondaryButton: {
//     flex: 1,
//     paddingVertical: 11,
//     paddingHorizontal: 12,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#28634D',
//     backgroundColor: '#FFFFFF',
//     alignItems: 'center',
//   },

//   secondaryButtonText: {
//     color: '#28634D',
//     fontSize: 13,
//     fontWeight: '600',
//   },

//   categoryRow: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//   },

//   categoryButton: {
//     paddingVertical: 11,
//     paddingHorizontal: 12,
//     borderRadius: 9,
//     backgroundColor: '#E9E6DC',
//   },

//   activeCategory: {
//     backgroundColor: '#28634D',
//   },

//   categoryText: {
//     color: '#5F625A',
//     fontSize: 12,
//     fontWeight: '600',
//   },

//   activeCategoryText: {
//     color: '#FFFFFF',
//   },

//   backgroundList: {
//     gap: 10,
//   },

//   backgroundCard: {
//     backgroundColor: '#FFFFFF',
//     borderWidth: 1,
//     borderColor: '#E0DDD3',
//     borderRadius: 10,
//     padding: 14,
//     flexDirection: 'row',
//     alignItems: 'center',
//   },

//   selectedBackground: {
//     borderColor: '#28634D',
//     borderWidth: 2,
//   },

//   backgroundInfo: {
//     flex: 1,
//   },

//   backgroundName: {
//     fontSize: 15,
//     fontWeight: 'bold',
//     color: '#333333',
//   },

//   backgroundDescription: {
//     fontSize: 12,
//     color: '#777777',
//     marginTop: 4,
//   },

//   suitableFor: {
//     fontSize: 11,
//     color: '#858176',
//     marginTop: 6,
//   },

//   selectionMark: {
//     fontSize: 22,
//     color: '#28634D',
//     marginLeft: 10,
//   },

//   generateButton: {
//     backgroundColor: '#28634D',
//     padding: 16,
//     borderRadius: 12,
//     alignItems: 'center',
//     marginTop: 30,
//   },

//   disabledButton: {
//     opacity: 0.5,
//   },

//   generateText: {
//     color: '#FFFFFF',
//     fontSize: 15,
//     fontWeight: 'bold',
//   },

//   statusBox: {
//     marginTop: 20,
//     padding: 16,
//     backgroundColor: '#E9E6DC',
//     borderRadius: 10,
//   },

//   statusTitle: {
//     fontWeight: 'bold',
//     color: '#28634D',
//     fontSize: 15,
//   },

//   statusText: {
//     color: '#555555',
//     marginTop: 8,
//     fontSize: 13,
//   },

//   statusLoader: {
//     marginTop: 12,
//   },

//   errorText: {
//     color: '#B42318',
//     marginTop: 12,
//     fontSize: 13,
//   },

//   resultContainer: {
//     marginTop: 25,
//     padding: 15,
//     backgroundColor: '#FFFFFF',
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: '#E0DDD3',
//   },

//   resultTitle: {
//     fontSize: 19,
//     fontWeight: 'bold',
//     color: '#28634D',
//     marginBottom: 15,
//   },

//   resultLoader: {
//     marginVertical: 30,
//   },

//   resultPreview: {
//     width: '100%',
//     height: 300,
//     backgroundColor: '#F8F6EF',
//     borderRadius: 10,
//   },

//   actionRow: {
//     flexDirection: 'row',
//     gap: 12,
//     marginTop: 16,
//   },

//   downloadButton: {
//     flex: 1,
//     backgroundColor: '#28634D',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//   },

//   shareButton: {
//     flex: 1,
//     backgroundColor: '#B17A42',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//   },

//   actionButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: 'bold',
//   },
// });
// //oldest code
// // import { useEffect, useState } from 'react';

// // import {
// //   View,
// //   Text,
// //   StyleSheet,
// //   ScrollView,
// //   Pressable,
// //   Image,
// //   ActivityIndicator,
// //   Alert,
// // } from 'react-native';

// // import * as MediaLibrary from 'expo-media-library/legacy';
// // import * as Sharing from 'expo-sharing';

// // import {
// //   pickProductImage,
// //   startImageProcessing,
// //   getImageJobStatus,
// //   getImageJobResult,
// //   ImageJob,
// // } from '@/features/image-studio/image-studio-api';

// // import {
// //   getBackgrounds,
// //   Background,
// //   BackgroundCategory,
// // } from '@/features/image-studio/background-api';

// // import type { ImagePickerAsset } from 'expo-image-picker';

// // const CATEGORIES: {
// //   id: BackgroundCategory;
// //   label: string;
// // }[] = [
// //   { id: 'clean', label: 'Clean Studio' },
// //   { id: 'creative', label: 'Creative Studio' },
// //   { id: 'lifestyle', label: 'Lifestyle' },
// // ];

// // export default function ImageStudioScreen() {
// //   const [image, setImage] = useState<ImagePickerAsset | null>(null);

// //   const [backgrounds, setBackgrounds] = useState<
// //     Record<BackgroundCategory, Background[]>
// //   >({
// //     clean: [],
// //     creative: [],
// //     lifestyle: [],
// //   });

// //   const [category, setCategory] =
// //     useState<BackgroundCategory>('clean');

// //   const [selectedBackground, setSelectedBackground] =
// //     useState<string | null>(null);

// //   const [loadingBackgrounds, setLoadingBackgrounds] =
// //     useState(true);

// //   const [uploading, setUploading] = useState(false);

// //   const [job, setJob] = useState<ImageJob | null>(null);

// //   const [error, setError] = useState('');

// //   // Generated image states.
// //   const [resultUri, setResultUri] = useState<string | null>(null);
// //   const [resultLoading, setResultLoading] = useState(false);
// //   const [savingImage, setSavingImage] = useState(false);
// //   const [sharingImage, setSharingImage] = useState(false);

// //   // Load available backgrounds.
// //   useEffect(() => {
// //     async function loadBackgrounds() {
// //       try {
// //         const data = await getBackgrounds();

// //         setBackgrounds(data);

// //         if (data.clean.length > 0) {
// //           setSelectedBackground(data.clean[0].id);
// //         }
// //       } catch (err) {
// //         setError(
// //           err instanceof Error
// //             ? err.message
// //             : 'Could not load backgrounds.'
// //         );
// //       } finally {
// //         setLoadingBackgrounds(false);
// //       }
// //     }

// //     loadBackgrounds();
// //   }, []);

// //   // Poll the backend while processing is active.
// //   useEffect(() => {
// //     if (
// //       !job?.job_id ||
// //       job.status === 'completed' ||
// //       job.status === 'failed'
// //     ) {
// //       return;
// //     }

// //     const timer = setTimeout(async () => {
// //       try {
// //         const updatedJob = await getImageJobStatus(job.job_id);
// //         setJob(updatedJob);
// //       } catch (err) {
// //         setError(
// //           err instanceof Error
// //             ? err.message
// //             : 'Could not check processing status.'
// //         );
// //       }
// //     }, 2000);

// //     return () => clearTimeout(timer);
// //   }, [job]);

// //   // Retrieve the generated image when processing completes.
// //   useEffect(() => {
// //     if (
// //       !job?.job_id ||
// //       job.status !== 'completed' ||
// //       resultUri
// //     ) {
// //       return;
// //     }

// //     let cancelled = false;

// //     async function loadResult() {
// //       try {
// //         setResultLoading(true);
// //         setError('');

// //         const uri = await getImageJobResult(job!.job_id);

// //         if (!cancelled) {
// //           setResultUri(uri);
// //         }
// //       } catch (err) {
// //         if (!cancelled) {
// //           setError(
// //             err instanceof Error
// //               ? err.message
// //               : 'Could not load generated image.'
// //           );
// //         }
// //       } finally {
// //         if (!cancelled) {
// //           setResultLoading(false);
// //         }
// //       }
// //     }

// //     loadResult();

// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [job?.job_id, job?.status, resultUri]);

// //   // Select a product photo.
// //   async function handlePickImage() {
// //     try {
// //       setError('');

// //       const selected = await pickProductImage();

// //       if (selected) {
// //         setImage(selected);
// //         setJob(null);
// //         setResultUri(null);
// //       }
// //     } catch (err) {
// //       Alert.alert(
// //         'Image selection failed',
// //         err instanceof Error
// //           ? err.message
// //           : 'Please try again.'
// //       );
// //     }
// //   }

// //   // Generate catalogue image.
// //   async function handleGenerate() {
// //     if (!image || !selectedBackground) {
// //       Alert.alert(
// //         'Missing information',
// //         'Select a product photo and a background first.'
// //       );
// //       return;
// //     }

// //     try {
// //       setError('');
// //       setUploading(true);
// //       setJob(null);
// //       setResultUri(null);

// //       const result = await startImageProcessing(image, {
// //         background_id: selectedBackground,
// //       });

// //       setJob(result);
// //     } catch (err) {
// //       setError(
// //         err instanceof Error
// //           ? err.message
// //           : 'Image processing could not start.'
// //       );
// //     } finally {
// //       setUploading(false);
// //     }
// //   }

// //   // Save generated image to the phone gallery.
// //   async function handleDownload() {
// //     if (!resultUri) return;

// //     try {
// //       setSavingImage(true);

// //       const permission =
// //         await MediaLibrary.requestPermissionsAsync(
// //           false,
// //           ['photo']
// //         );

// //       if (!permission.granted) {
// //         Alert.alert(
// //           'Permission required',
// //           'Allow photo library access to save your catalogue image.'
// //         );
// //         return;
// //       }

// //       await MediaLibrary.saveToLibraryAsync(resultUri);

// //       Alert.alert(
// //         'Image saved',
// //         'Your catalogue image has been saved to your gallery.'
// //       );
// //     } catch (err) {
// //       Alert.alert(
// //         'Download failed',
// //         err instanceof Error
// //           ? err.message
// //           : 'Please try again.'
// //       );
// //     } finally {
// //       setSavingImage(false);
// //     }
// //   }

// //   // Share generated image using the phone's native share menu.
// //   async function handleShare() {
// //     if (!resultUri) return;

// //     try {
// //       setSharingImage(true);

// //       const available = await Sharing.isAvailableAsync();

// //       if (!available) {
// //         Alert.alert(
// //           'Sharing unavailable',
// //           'Sharing is not available on this device.'
// //         );
// //         return;
// //       }

// //       await Sharing.shareAsync(resultUri, {
// //         mimeType: 'image/png',
// //         dialogTitle: 'Share your catalogue image',
// //         UTI: 'public.png',
// //       });
// //     } catch (err) {
// //       Alert.alert(
// //         'Sharing failed',
// //         err instanceof Error
// //           ? err.message
// //           : 'Please try again.'
// //       );
// //     } finally {
// //       setSharingImage(false);
// //     }
// //   }

// //   const currentBackgrounds = backgrounds[category];

// //   const isProcessing =
// //     uploading ||
// //     job?.status === 'queued' ||
// //     job?.status === 'processing';

// //   return (
// //     <ScrollView
// //       style={styles.container}
// //       contentContainerStyle={styles.content}
// //     >
// //       <Text style={styles.title}>AI Image Studio</Text>

// //       <Text style={styles.subtitle}>
// //         Create professional catalogue photographs
// //         of your handmade products.
// //       </Text>

// //       {/* Image selection */}
// //       <Text style={styles.sectionTitle}>
// //         1. Select product photo
// //       </Text>

// //       <Pressable
// //         style={styles.uploadBox}
// //         onPress={handlePickImage}
// //         disabled={isProcessing}
// //       >
// //         {image ? (
// //           <Image
// //             source={{ uri: image.uri }}
// //             style={styles.preview}
// //             resizeMode="contain"
// //           />
// //         ) : (
// //           <>
// //             <Text style={styles.uploadIcon}>＋</Text>

// //             <Text style={styles.uploadText}>
// //               Choose photo from gallery
// //             </Text>

// //             <Text style={styles.hint}>
// //               Select a clear photograph of your product.
// //             </Text>
// //           </>
// //         )}
// //       </Pressable>

// //       {image && (
// //         <Pressable
// //           onPress={handlePickImage}
// //           disabled={isProcessing}
// //         >
// //           <Text style={styles.changePhoto}>
// //             Change photo
// //           </Text>
// //         </Pressable>
// //       )}

// //       {/* Category selection */}
// //       <Text style={styles.sectionTitle}>
// //         2. Choose background style
// //       </Text>

// //       <View style={styles.categoryRow}>
// //         {CATEGORIES.map((item) => (
// //           <Pressable
// //             key={item.id}
// //             style={[
// //               styles.categoryButton,
// //               category === item.id && styles.activeCategory,
// //             ]}
// //             disabled={isProcessing}
// //             onPress={() => {
// //               setCategory(item.id);

// //               setSelectedBackground(
// //                 backgrounds[item.id][0]?.id ?? null
// //               );

// //               setJob(null);
// //               setResultUri(null);
// //               setError('');
// //             }}
// //           >
// //             <Text
// //               style={[
// //                 styles.categoryText,
// //                 category === item.id &&
// //                   styles.activeCategoryText,
// //               ]}
// //             >
// //               {item.label}
// //             </Text>
// //           </Pressable>
// //         ))}
// //       </View>

// //       {/* Background selection */}
// //       <Text style={styles.sectionTitle}>
// //         3. Select a background
// //       </Text>

// //       {loadingBackgrounds ? (
// //         <ActivityIndicator color="#28634D" />
// //       ) : currentBackgrounds.length === 0 ? (
// //         <Text style={styles.hint}>
// //           No backgrounds available in this category.
// //         </Text>
// //       ) : (
// //         <View style={styles.backgroundList}>
// //           {currentBackgrounds.map((background) => (
// //             <Pressable
// //               key={background.id}
// //               style={[
// //                 styles.backgroundCard,
// //                 selectedBackground === background.id &&
// //                   styles.selectedBackground,
// //               ]}
// //               disabled={isProcessing}
// //               onPress={() => {
// //                 setSelectedBackground(background.id);
// //                 setJob(null);
// //                 setResultUri(null);
// //                 setError('');
// //               }}
// //             >
// //               <View style={styles.backgroundInfo}>
// //                 <Text style={styles.backgroundName}>
// //                   {background.name}
// //                 </Text>

// //                 <Text style={styles.backgroundDescription}>
// //                   {background.description}
// //                 </Text>

// //                 <Text style={styles.suitableFor}>
// //                   Suitable for:{' '}
// //                   {background.suitable_for.join(', ')}
// //                 </Text>
// //               </View>

// //               <Text style={styles.selectionMark}>
// //                 {selectedBackground === background.id
// //                   ? '✓'
// //                   : '○'}
// //               </Text>
// //             </Pressable>
// //           ))}
// //         </View>
// //       )}

// //       {/* Generate */}
// //       <Pressable
// //         style={[
// //           styles.generateButton,
// //           (isProcessing || loadingBackgrounds) &&
// //             styles.disabledButton,
// //         ]}
// //         onPress={handleGenerate}
// //         disabled={
// //           isProcessing ||
// //           loadingBackgrounds ||
// //           !image ||
// //           !selectedBackground
// //         }
// //       >
// //         {uploading ? (
// //           <ActivityIndicator color="#FFFFFF" />
// //         ) : (
// //           <Text style={styles.generateText}>
// //             ✨ Generate catalogue image
// //           </Text>
// //         )}
// //       </Pressable>

// //       {/* Processing status */}
// //       {job && (
// //         <View style={styles.statusBox}>
// //           <Text style={styles.statusTitle}>
// //             Processing status
// //           </Text>

// //           <Text style={styles.statusText}>
// //             {job.status === 'queued' &&
// //               'Your image is in the queue.'}

// //             {job.status === 'processing' &&
// //               'Enhancing your product photo...'}

// //             {job.status === 'completed' &&
// //               'Processing completed successfully.'}

// //             {job.status === 'failed' &&
// //               'Image processing failed.'}
// //           </Text>

// //           {isProcessing && (
// //             <ActivityIndicator
// //               color="#28634D"
// //               style={styles.statusLoader}
// //             />
// //           )}

// //           {job.status === 'failed' && (
// //             <Text style={styles.errorText}>
// //               {job.error || 'Please try again.'}
// //             </Text>
// //           )}
// //         </View>
// //       )}

// //       {/* Generated catalogue image */}
// //       {job?.status === 'completed' && (
// //         <View style={styles.resultContainer}>
// //           <Text style={styles.resultTitle}>
// //             Your catalogue image
// //           </Text>

// //           {resultLoading ? (
// //             <ActivityIndicator
// //               size="large"
// //               color="#28634D"
// //               style={styles.resultLoader}
// //             />
// //           ) : resultUri ? (
// //             <>
// //               <Image
// //                 source={{ uri: resultUri }}
// //                 style={styles.resultPreview}
// //                 resizeMode="contain"
// //               />

// //               <View style={styles.actionRow}>
// //                 <Pressable
// //                   style={[
// //                     styles.downloadButton,
// //                     savingImage && styles.disabledButton,
// //                   ]}
// //                   onPress={handleDownload}
// //                   disabled={savingImage || sharingImage}
// //                 >
// //                   {savingImage ? (
// //                     <ActivityIndicator color="#FFFFFF" />
// //                   ) : (
// //                     <Text style={styles.actionButtonText}>
// //                       ↓ Download
// //                     </Text>
// //                   )}
// //                 </Pressable>

// //                 <Pressable
// //                   style={[
// //                     styles.shareButton,
// //                     sharingImage && styles.disabledButton,
// //                   ]}
// //                   onPress={handleShare}
// //                   disabled={sharingImage || savingImage}
// //                 >
// //                   {sharingImage ? (
// //                     <ActivityIndicator color="#FFFFFF" />
// //                   ) : (
// //                     <Text style={styles.actionButtonText}>
// //                       ↗ Share
// //                     </Text>
// //                   )}
// //                 </Pressable>
// //               </View>
// //             </>
// //           ) : (
// //             <Text style={styles.hint}>
// //               Could not load your generated image.
// //               Check the error below and try again.
// //             </Text>
// //           )}
// //         </View>
// //       )}

// //       {/* Error messages */}
// //       {error !== '' && (
// //         <Text style={styles.errorText}>{error}</Text>
// //       )}
// //     </ScrollView>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#F8F6EF',
// //   },

// //   content: {
// //     padding: 20,
// //     paddingBottom: 45,
// //   },

// //   title: {
// //     fontSize: 27,
// //     fontWeight: 'bold',
// //     color: '#28634D',
// //   },

// //   subtitle: {
// //     fontSize: 14,
// //     color: '#858176',
// //     marginTop: 8,
// //     lineHeight: 21,
// //   },

// //   sectionTitle: {
// //     fontSize: 17,
// //     fontWeight: 'bold',
// //     color: '#28634D',
// //     marginTop: 28,
// //     marginBottom: 13,
// //   },

// //   uploadBox: {
// //     minHeight: 190,
// //     borderWidth: 1.5,
// //     borderColor: '#C9C5B8',
// //     borderStyle: 'dashed',
// //     borderRadius: 14,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     padding: 15,
// //     backgroundColor: '#FFFFFF',
// //   },

// //   uploadIcon: {
// //     fontSize: 36,
// //     color: '#28634D',
// //   },

// //   uploadText: {
// //     fontSize: 15,
// //     fontWeight: '600',
// //     color: '#28634D',
// //     marginTop: 8,
// //   },

// //   hint: {
// //     fontSize: 12,
// //     color: '#858176',
// //     marginTop: 8,
// //     lineHeight: 18,
// //   },

// //   preview: {
// //     width: '100%',
// //     height: 220,
// //   },

// //   changePhoto: {
// //     color: '#28634D',
// //     fontWeight: '600',
// //     textAlign: 'right',
// //     marginTop: 10,
// //   },

// //   categoryRow: {
// //     flexDirection: 'row',
// //     flexWrap: 'wrap',
// //     gap: 8,
// //   },

// //   categoryButton: {
// //     paddingVertical: 11,
// //     paddingHorizontal: 12,
// //     borderRadius: 9,
// //     backgroundColor: '#E9E6DC',
// //   },

// //   activeCategory: {
// //     backgroundColor: '#28634D',
// //   },

// //   categoryText: {
// //     color: '#5F625A',
// //     fontSize: 12,
// //     fontWeight: '600',
// //   },

// //   activeCategoryText: {
// //     color: '#FFFFFF',
// //   },

// //   backgroundList: {
// //     gap: 10,
// //   },

// //   backgroundCard: {
// //     backgroundColor: '#FFFFFF',
// //     borderWidth: 1,
// //     borderColor: '#E0DDD3',
// //     borderRadius: 10,
// //     padding: 14,
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //   },

// //   selectedBackground: {
// //     borderColor: '#28634D',
// //     borderWidth: 2,
// //   },

// //   backgroundInfo: {
// //     flex: 1,
// //   },

// //   backgroundName: {
// //     fontSize: 15,
// //     fontWeight: 'bold',
// //     color: '#333333',
// //   },

// //   backgroundDescription: {
// //     fontSize: 12,
// //     color: '#777777',
// //     marginTop: 4,
// //   },

// //   suitableFor: {
// //     fontSize: 11,
// //     color: '#858176',
// //     marginTop: 6,
// //   },

// //   selectionMark: {
// //     fontSize: 22,
// //     color: '#28634D',
// //     marginLeft: 10,
// //   },

// //   generateButton: {
// //     backgroundColor: '#28634D',
// //     padding: 16,
// //     borderRadius: 12,
// //     alignItems: 'center',
// //     marginTop: 30,
// //   },

// //   disabledButton: {
// //     opacity: 0.5,
// //   },

// //   generateText: {
// //     color: '#FFFFFF',
// //     fontSize: 15,
// //     fontWeight: 'bold',
// //   },

// //   statusBox: {
// //     marginTop: 20,
// //     padding: 16,
// //     backgroundColor: '#E9E6DC',
// //     borderRadius: 10,
// //   },

// //   statusTitle: {
// //     fontWeight: 'bold',
// //     color: '#28634D',
// //     fontSize: 15,
// //   },

// //   statusText: {
// //     color: '#555555',
// //     marginTop: 8,
// //     fontSize: 13,
// //   },

// //   statusLoader: {
// //     marginTop: 12,
// //   },

// //   errorText: {
// //     color: '#B42318',
// //     marginTop: 12,
// //     fontSize: 13,
// //   },

// //   resultContainer: {
// //     marginTop: 25,
// //     padding: 15,
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 14,
// //     borderWidth: 1,
// //     borderColor: '#E0DDD3',
// //   },

// //   resultTitle: {
// //     fontSize: 19,
// //     fontWeight: 'bold',
// //     color: '#28634D',
// //     marginBottom: 15,
// //   },

// //   resultLoader: {
// //     marginVertical: 30,
// //   },

// //   resultPreview: {
// //     width: '100%',
// //     height: 300,
// //     backgroundColor: '#F8F6EF',
// //     borderRadius: 10,
// //   },

// //   actionRow: {
// //     flexDirection: 'row',
// //     gap: 12,
// //     marginTop: 16,
// //   },

// //   downloadButton: {
// //     flex: 1,
// //     backgroundColor: '#28634D',
// //     padding: 15,
// //     borderRadius: 10,
// //     alignItems: 'center',
// //   },

// //   shareButton: {
// //     flex: 1,
// //     backgroundColor: '#B17A42',
// //     padding: 15,
// //     borderRadius: 10,
// //     alignItems: 'center',
// //   },

// //   actionButtonText: {
// //     color: '#FFFFFF',
// //     fontSize: 14,
// //     fontWeight: 'bold',
// //   },
// // });
