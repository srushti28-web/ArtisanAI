import { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

type CapturedPhoto = {
  uri: string;
  fileName: string;
  mimeType: string;
  width: number;
  height: number;
};

export default function TakePhotoScreen() {
  const router = useRouter();
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null);

  async function pick(source: 'camera' | 'library') {
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            'Camera access needed',
            'Allow camera access in your phone settings.'
          );
          return;
        }
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        quality: 0.85,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setPhoto({
          uri: asset.uri,
          fileName: asset.fileName ?? 'camera-photo.jpg',
          mimeType: asset.mimeType ?? 'image/jpeg',
          width: asset.width ?? 0,
          height: asset.height ?? 0,
        });
      }
    } catch {
      Alert.alert('Unable to get a photo', 'Please try again.');
    }
  }

  function getPhotoParams() {
    if (!photo) return undefined;
    return {
      photoUri: photo.uri,
      fileName: photo.fileName,
      mimeType: photo.mimeType,
      width: String(photo.width),
      height: String(photo.height),
    };
  }

  function handleUseInStudio() {
    const params = getPhotoParams();
    if (!params) return;
    router.push({ pathname: '/image-studio', params });
  }

  function handleAttachToProduct() {
    const params = getPhotoParams();
    if (!params) return;
    router.push({ pathname: '/add-product', params });
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.link}>← Back</Text>
      </Pressable>

      <Text style={typography.title}>Take a Photo</Text>

      {photo && (
        <>
          <Image
            source={{ uri: photo.uri }}
            style={styles.preview}
            resizeMode="contain"
          />

          <View style={styles.actionsGroup}>
            <Pressable style={styles.button} onPress={handleUseInStudio}>
              <Text style={styles.buttonText}>Use in AI Studio</Text>
            </Pressable>

            <View style={styles.row}>
              <Pressable style={styles.outlineButton} onPress={handleAttachToProduct}>
                <Text style={styles.outlineButtonText}>Attach to Product</Text>
              </Pressable>

              <Pressable
                style={styles.outlineButton}
                onPress={() => {
                  setPhoto(null);
                  void pick('camera');
                }}
              >
                <Text style={styles.outlineButtonText}>Retake</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}

      {!photo && (
        <>
          <Pressable style={styles.button} onPress={() => pick('camera')}>
            <Text style={styles.buttonText}>Open Camera</Text>
          </Pressable>

          <Pressable style={styles.outlineButton} onPress={() => pick('library')}>
            <Text style={styles.outlineButtonText}>Choose from Gallery</Text>
          </Pressable>

          <Text style={typography.body}>
            Capture a product photo first, then choose where to send it.
          </Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 16, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  preview: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  actionsGroup: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonText: { ...typography.heading, color: colors.onPrimary },
  outlineButton: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  outlineButtonText: { ...typography.heading, color: colors.primary },
});





// import { useState } from 'react';
// import { Alert, Image, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
// import { useRouter } from 'expo-router';
// import * as ImagePicker from 'expo-image-picker';
// import { colors, radii, spacing, typography } from '@/theme/app-theme';

// export default function TakePhotoScreen() {
//   const router = useRouter();
//   const [uri, setUri] = useState<string | null>(null);

//   async function pick(source: 'camera' | 'library') {
//     try {
//       if (source === 'camera') {
//         const permission = await ImagePicker.requestCameraPermissionsAsync();
//         if (!permission.granted) {
//           Alert.alert('Camera access needed', 'Allow camera access in your phone settings.');
//           return;
//         }
//       }
//       const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8 };
//       const result = source === 'camera'
//         ? await ImagePicker.launchCameraAsync(options)
//         : await ImagePicker.launchImageLibraryAsync(options);
//       if (!result.canceled) setUri(result.assets[0].uri);
//     } catch {
//       Alert.alert('Unable to get a photo', 'Please try again.');
//     }
//   }

//   return (
//     <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
//       <Pressable onPress={() => router.back()} hitSlop={12}>
//         <Text style={styles.link}>← Back</Text>
//       </Pressable>
//       <Text style={typography.title}>Take a Photo</Text>
//       {uri && <Image source={{ uri }} style={styles.preview} resizeMode="contain" />}
//       <Pressable style={styles.button} onPress={() => pick('camera')}>
//         <Text style={styles.buttonText}>Open Camera</Text>
//       </Pressable>
//       <Pressable style={styles.button} onPress={() => pick('library')}>
//         <Text style={styles.buttonText}>Choose from Gallery</Text>
//       </Pressable>
//       <Text style={typography.body}>The photo stays on this screen and is not saved or uploaded yet.</Text>
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   screen: { flex: 1, backgroundColor: colors.background },
//   content: { padding: spacing.lg, paddingTop: 16, gap: spacing.md },
//   link: { ...typography.heading, color: colors.primary },
//   preview: { width: '100%', aspectRatio: 1, borderRadius: radii.lg, backgroundColor: colors.surface },
//   button: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' },
//   buttonText: { ...typography.heading, color: colors.onPrimary },
// });
