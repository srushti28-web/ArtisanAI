import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

export default function TakePhotoScreen() {
  const router = useRouter();
  const [uri, setUri] = useState<string | null>(null);

  async function pick(source: 'camera' | 'library') {
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Camera access needed', 'Allow camera access in your phone settings.');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8 };
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (!result.canceled) setUri(result.assets[0].uri);
    } catch {
      Alert.alert('Unable to get a photo', 'Please try again.');
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.link}>← Back</Text>
      </Pressable>
      <Text style={typography.title}>Take a Photo</Text>
      {uri && <Image source={{ uri }} style={styles.preview} resizeMode="contain" />}
      <Pressable style={styles.button} onPress={() => pick('camera')}>
        <Text style={styles.buttonText}>Open Camera</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => pick('library')}>
        <Text style={styles.buttonText}>Choose from Gallery</Text>
      </Pressable>
      <Text style={typography.body}>The photo stays on this screen and is not saved or uploaded yet.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 16, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  preview: { width: '100%', aspectRatio: 1, borderRadius: radii.lg, backgroundColor: colors.surface },
  button: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' },
  buttonText: { ...typography.heading, color: colors.onPrimary },
});
