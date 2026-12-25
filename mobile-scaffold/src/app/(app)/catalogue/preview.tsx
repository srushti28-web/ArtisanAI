import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { generatePdfMock, getCatalogue, getDraft } from '@/features/catalogue/catalogue-mock';
import CatalogueTemplate from '@/features/catalogue/catalogue-template';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

export default function CataloguePreviewScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [document] = useState(() => (id ? getCatalogue(id) : getDraft()));
  const [generated, setGenerated] = useState(Boolean(id));
  const [busy, setBusy] = useState(false);

  async function generate() {
    if (!document || busy || generated) return;
    setBusy(true);
    await generatePdfMock(document);
    setGenerated(true);
    setBusy(false);
    Alert.alert('Mock PDF generated', 'Added to history. No real file was created.');
  }

  function edit() {
    if (id) router.push({ pathname: '/catalogue', params: { from: id } });
    else router.back();
  }

  const button = (label: string, onPress: () => void, disabled = false) => (
    <Pressable style={[styles.button, disabled && styles.disabled]} onPress={onPress} disabled={disabled}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.link}>← Back</Text>
      </Pressable>
      <Text style={typography.title}>Preview</Text>
      {document ? (
        <>
          <CatalogueTemplate document={document} />
          {button('Edit', edit)}
          {button(generated ? 'PDF generated (mock)' : 'Generate PDF', generate, generated || busy)}
          {button('Download PDF',
            () => Alert.alert('Mock download', 'No file was saved to your device.'), !generated)}
        </>
      ) : (
        <Text style={typography.body}>Catalogue not found.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 16, paddingBottom: spacing.xl, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  button: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' },
  buttonText: { ...typography.heading, color: colors.onPrimary },
  disabled: { opacity: 0.5 },
});
