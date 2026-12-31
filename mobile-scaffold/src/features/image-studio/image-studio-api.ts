import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';

import { fetch as expoFetch } from 'expo/fetch';
import { File, Paths } from 'expo-file-system';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_KEY = 'artisian_auth_token';

export interface ImageJob {
  job_id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  message?: string;
  error?: string | null;
}

export interface ImageProcessingSettings {
  background_id: string;
  product_scale?: number;
  brightness?: number;
  contrast?: number;
  sharpness?: number;
  color?: number;
}

// Select a product photo from the phone gallery.
export async function pickProductImage() {
  const permission =
    await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    throw new Error('Gallery permission is required.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 1,
  });

  if (result.canceled || !result.assets.length) {
    return null;
  }

  return result.assets[0];
}

// Take a product photo directly using the phone camera.
export async function takeProductPhoto() {
  const permission =
    await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    throw new Error('Camera permission is required.');
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 1,
  });

  if (result.canceled || !result.assets.length) {
    return null;
  }

  return result.assets[0];
}

// Upload the image and start catalogue generation.
export async function startImageProcessing(
  image: ImagePicker.ImagePickerAsset,
  settings: ImageProcessingSettings
): Promise<ImageJob> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  const formData = new FormData();

  // Expo File provides a supported file implementation
  // for multipart uploads using expo/fetch.
  const imageFile = new File(image.uri);

  formData.append(
    'image',
    imageFile,
    image.fileName || 'product-image.jpg'
  );

  formData.append('background_id', settings.background_id);
  formData.append(
    'product_scale',
    String(settings.product_scale ?? 0.72)
  );
  formData.append(
    'brightness',
    String(settings.brightness ?? 1.08)
  );
  formData.append(
    'contrast',
    String(settings.contrast ?? 1.08)
  );
  formData.append(
    'sharpness',
    String(settings.sharpness ?? 1.15)
  );
  formData.append(
    'color',
    String(settings.color ?? 1.02)
  );

  const token = await SecureStore.getItemAsync(TOKEN_KEY);

  const response = await expoFetch(
    `${API_URL.replace(/\/$/, '')}/image-studio/process`,
    {
      method: 'POST',
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
      body: formData,
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail ||
        data.message ||
        `Image processing request failed (${response.status}).`
    );
  }

  return data as ImageJob;
}

// Retrieve the current processing status.
export async function getImageJobStatus(
  jobId: string
): Promise<ImageJob> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  const token = await SecureStore.getItemAsync(TOKEN_KEY);

  const response = await expoFetch(
    `${API_URL.replace(/\/$/, '')}/image-studio/jobs/${jobId}`,
    {
      method: 'GET',
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail ||
        data.message ||
        `Could not check image status (${response.status}).`
    );
  }

  return data as ImageJob;
}

// Download the completed catalogue image into the app cache.
// Returns a local file URI for preview, saving and sharing.
export async function getImageJobResult(
  jobId: string
): Promise<string> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  const token = await SecureStore.getItemAsync(TOKEN_KEY);

  const response = await expoFetch(
    `${API_URL.replace(/\/$/, '')}/image-studio/jobs/${jobId}/result`,
    {
      method: 'GET',
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    throw new Error(
      errorData.detail ||
        errorData.message ||
        `Could not download generated image (${response.status}).`
    );
  }

  const resultFile = new File(
    Paths.cache,
    `catalogue-${jobId}.png`
  );

  await resultFile.write(await response.bytes());

  return resultFile.uri;
}

// import * as ImagePicker from 'expo-image-picker';
// import * as SecureStore from 'expo-secure-store';

// import { fetch as expoFetch } from 'expo/fetch';
// import { File, Paths } from 'expo-file-system';

// const API_URL = process.env.EXPO_PUBLIC_API_URL;
// const TOKEN_KEY = 'artisian_auth_token';

// export interface ImageJob {
//   job_id: string;
//   status: 'queued' | 'processing' | 'completed' | 'failed';
//   message?: string;
//   error?: string | null;
// }

// export interface ImageProcessingSettings {
//   background_id: string;
//   product_scale?: number;
//   brightness?: number;
//   contrast?: number;
//   sharpness?: number;
//   color?: number;
// }

// // Select a product photo from the phone gallery.
// export async function pickProductImage() {
//   const permission =
//     await ImagePicker.requestMediaLibraryPermissionsAsync();

//   if (!permission.granted) {
//     throw new Error('Gallery permission is required.');
//   }

//   const result = await ImagePicker.launchImageLibraryAsync({
//     mediaTypes: ['images'],
//     allowsEditing: true,
//     quality: 1,
//   });

//   if (result.canceled || !result.assets.length) {
//     return null;
//   }

//   return result.assets[0];
// }

// // Upload the image and start catalogue generation.
// export async function startImageProcessing(
//   image: ImagePicker.ImagePickerAsset,
//   settings: ImageProcessingSettings
// ): Promise<ImageJob> {
//   if (!API_URL) {
//     throw new Error('API URL is not configured.');
//   }

//   const formData = new FormData();

//   // Expo File provides a supported file implementation
//   // for multipart uploads using expo/fetch.
//   const imageFile = new File(image.uri);

//   formData.append(
//     'image',
//     imageFile,
//     image.fileName || 'product-image.jpg'
//   );

//   formData.append('background_id', settings.background_id);
//   formData.append(
//     'product_scale',
//     String(settings.product_scale ?? 0.72)
//   );
//   formData.append(
//     'brightness',
//     String(settings.brightness ?? 1.08)
//   );
//   formData.append(
//     'contrast',
//     String(settings.contrast ?? 1.08)
//   );
//   formData.append(
//     'sharpness',
//     String(settings.sharpness ?? 1.15)
//   );
//   formData.append(
//     'color',
//     String(settings.color ?? 1.02)
//   );

//   const token = await SecureStore.getItemAsync(TOKEN_KEY);

//   const response = await expoFetch(
//     `${API_URL.replace(/\/$/, '')}/image-studio/process`,
//     {
//       method: 'POST',
//       headers: token
//         ? { Authorization: `Bearer ${token}` }
//         : {},
//       body: formData,
//     }
//   );

//   const data = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(
//       data.detail ||
//         data.message ||
//         `Image processing request failed (${response.status}).`
//     );
//   }

//   return data as ImageJob;
// }

// // Retrieve the current processing status.
// export async function getImageJobStatus(
//   jobId: string
// ): Promise<ImageJob> {
//   if (!API_URL) {
//     throw new Error('API URL is not configured.');
//   }

//   const token = await SecureStore.getItemAsync(TOKEN_KEY);

//   const response = await expoFetch(
//     `${API_URL.replace(/\/$/, '')}/image-studio/jobs/${jobId}`,
//     {
//       method: 'GET',
//       headers: token
//         ? { Authorization: `Bearer ${token}` }
//         : {},
//     }
//   );

//   const data = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(
//       data.detail ||
//         data.message ||
//         `Could not check image status (${response.status}).`
//     );
//   }

//   return data as ImageJob;
// }

// // Download the completed catalogue image into the app cache.
// // Returns a local file URI for preview, saving and sharing.
// export async function getImageJobResult(
//   jobId: string
// ): Promise<string> {
//   if (!API_URL) {
//     throw new Error('API URL is not configured.');
//   }

//   const token = await SecureStore.getItemAsync(TOKEN_KEY);

//   const response = await expoFetch(
//     `${API_URL.replace(/\/$/, '')}/image-studio/jobs/${jobId}/result`,
//     {
//       method: 'GET',
//       headers: token
//         ? { Authorization: `Bearer ${token}` }
//         : {},
//     }
//   );

//   if (!response.ok) {
//     const errorData = await response.json().catch(() => ({}));

//     throw new Error(
//       errorData.detail ||
//         errorData.message ||
//         `Could not download generated image (${response.status}).`
//     );
//   }

//   const resultFile = new File(
//     Paths.cache,
//     `catalogue-${jobId}.png`
//   );

//   await resultFile.write(await response.bytes());

//   return resultFile.uri;
// }
