import { useCallback, useState } from 'react';
import { Alert, BackHandler, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet,
  Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import ChipGroup from '@/features/content/chip-group';
import { CONTENT_TYPES, LANGUAGES, PLATFORMS, generateContent, saveContent,
  type ContentRequest, type ContentType, type Language, type Platform } from '@/features/content/content-mock';
import { getProducts, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

type Step = 'setup' | 'clarify' | 'result';

export default function ContentScreen() {
  const router = useRouter();
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState(productId ?? '');
  const [platform, setPlatform] = useState<Platform>('Instagram');
  const [type, setType] = useState<ContentType>('Social media caption');
  const [language, setLanguage] = useState<Language>('English');
  const [step, setStep] = useState<Step>('setup');
  const [description, setDescription] = useState('');
  const [materials, setMaterials] = useState('');
  const [request, setRequest] = useState<ContentRequest | null>(null);
  const [variant, setVariant] = useState(0);
  const [text, setText] = useState('');
  const [edited, setEdited] = useState(false);
  const [status, setStatus] = useState('');

  const product = products.find((p) => p.id === selectedId);

  useFocusEffect(useCallback(() => { getProducts().then(setProducts); }, []));

  const goBack = useCallback(() => {
    if (step === 'setup') return false;
    setStep('setup');
    return true;
  }, [step]);

  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => subscription.remove();
  }, [goBack]));

  function selectProduct(id: string) {
    setSelectedId(id);
    setDescription('');
    setMaterials('');
  }

  function generate() {
    if (!product) return;
    const next: ContentRequest = {
      platform, type, language,
      product: {
        ...product,
        description: product.description || description.trim() || null,
        materials: product.materials || materials.trim() || null,
      },
    };
    setRequest(next);
    setVariant(0);
    setText(generateContent(next, 0));
    setEdited(false);
    setStatus('');
    setStep('result');
  }

  function start() {
    if (!product) return Alert.alert('Select a product', 'Choose an existing product first.');
    if (!product.description || !product.materials) setStep('clarify');
    else generate();
  }

  function regenerate() {
    if (!request) return;
    const run = () => {
      setText(generateContent(request, variant + 1));
      setVariant(variant + 1);
      setEdited(false);
      setStatus('');
    };
    if (!edited) return run();
    Alert.alert('Replace your edits?', 'Regenerating overwrites the text.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Regenerate', onPress: run },
    ]);
  }

  async function copy() {
    try {
      await Clipboard.setStringAsync(text);
      setStatus('Copied');
    } catch {
      setStatus('Unable to copy');
    }
  }

  async function save() {
    if (!request || !text.trim()) return setStatus('Nothing to save');
    await saveContent({ ...request, text });
    setStatus('Saved for this session');
  }

  const button = (label: string, onPress: () => void) => (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView key={step} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => { if (!goBack()) router.back(); }} hitSlop={12}>
          <Text style={styles.link}>← Back</Text>
        </Pressable>
        <Text style={typography.title}>AI Content Creation</Text>
        <View style={styles.notice}>
          <Text style={typography.body}>
            Based only on your product details. Materials, origin, craftsmanship and other facts are never invented.
          </Text>
        </View>

        {step === 'setup' && (
          <>
            <Text style={typography.heading}>Product</Text>
            {products.length === 0 && button('Add a product first', () => router.push('/add-product'))}
            {products.map((p) => (
              <Pressable key={p.id} onPress={() => selectProduct(p.id)}
                accessibilityState={{ selected: p.id === selectedId }}
                style={[styles.card, p.id === selectedId && styles.selected]}>
                <Text style={typography.heading}>{p.id === selectedId ? '✓ ' : ''}{p.product_name}</Text>
              </Pressable>
            ))}
            <ChipGroup label="Platform" options={PLATFORMS} value={platform} onChange={setPlatform} />
            <ChipGroup label="Content type" options={CONTENT_TYPES} value={type} onChange={setType} />
            <ChipGroup label="Language" options={LANGUAGES} value={language} onChange={setLanguage} />
            {button('Continue', start)}
          </>
        )}

        {step === 'clarify' && product && (
          <>
            <Text style={typography.heading}>Some details are missing</Text>
            <Text style={typography.body}>
              Add only what you know to be true, or leave blank to skip. Used for this content only.
            </Text>
            {!product.description && (
              <TextInput style={styles.input} value={description} onChangeText={setDescription}
                placeholder="Description (optional)" placeholderTextColor={colors.muted} multiline />
            )}
            {!product.materials && (
              <TextInput style={styles.input} value={materials} onChangeText={setMaterials}
                placeholder="Materials used (optional)" placeholderTextColor={colors.muted} multiline />
            )}
            {button('Generate content', generate)}
          </>
        )}

        {step === 'result' && request && (
          <>
            <Text style={typography.body}>
              {request.platform} · {request.type} · {request.language}
            </Text>
            <Text style={typography.body}>
              Sample text. Product details appear as you typed them. Check before sharing.
            </Text>
            <TextInput style={[styles.input, styles.editor]} value={text} multiline
              accessibilityLabel="Generated content"
              onChangeText={(value) => { setText(value); setEdited(true); setStatus(''); }} />
            {button('Copy', copy)}
            {button('Regenerate', regenerate)}
            {button('Save', save)}
            {!!status && <Text style={styles.link}>{status}</Text>}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 16, paddingBottom: spacing.xl, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  notice: { borderLeftWidth: 4, borderColor: colors.primary, backgroundColor: colors.surface, padding: spacing.md },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.md, padding: spacing.md },
  selected: { borderColor: colors.primary, borderWidth: 2 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm,
    padding: spacing.md, color: colors.text, textAlignVertical: 'top' },
  editor: { minHeight: 180 },
  button: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' },
  buttonText: { ...typography.heading, color: colors.onPrimary },
});
