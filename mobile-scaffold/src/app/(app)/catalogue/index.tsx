import { useCallback, useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Switch,
  Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/features/auth/context/AuthContext';
import { getCatalogue, setDraft } from '@/features/catalogue/catalogue-mock';
import ChipGroup from '@/features/content/chip-group';
import { LANGUAGES, type Language } from '@/features/content/content-mock';
import { getProducts, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

export default function CatalogueScreen() {
  const router = useRouter();
  const { artisan } = useAuth();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [identity, setIdentity] = useState(artisan?.full_name ?? '');
  const [language, setLanguage] = useState<Language>('English');
  const [showPrice, setShowPrice] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => { getProducts().then(setProducts); }, []));

  // "Edit" on a saved catalogue opens this screen with its settings.
  useEffect(() => {
    const record = from ? getCatalogue(from) : null;
    if (!record) return;
    setIds(record.items.map((item) => item.id));
    setName(record.name);
    setIdentity(record.identity);
    setLanguage(record.language);
    setShowPrice(record.showPrice);
  }, [from]);

  const selected = products.filter((p) => ids.includes(p.id));

  function preview() {
    const problem = !selected.length ? 'Select at least one product.'
      : !name.trim() ? 'Enter a catalogue name.'
      : !identity.trim() ? 'Enter your artisan or business name.' : '';
    setError(problem);
    if (problem) return;
    setDraft({ name: name.trim(), identity: identity.trim(), language, showPrice, items: selected });
    router.push('/catalogue/preview');
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.link}>← Back</Text>
        </Pressable>
        <Text style={typography.title}>Make a Catalogue</Text>
        <Pressable onPress={() => router.push('/catalogue/history')}>
          <Text style={styles.link}>View catalogue history</Text>
        </Pressable>

        <Text style={typography.heading}>Products ({selected.length} selected)</Text>
        {products.length === 0 && <Text style={typography.body}>Add a product first.</Text>}
        {products.map((p) => {
          const on = ids.includes(p.id);
          return (
            <Pressable key={p.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={[styles.card, on && styles.selected]}
              onPress={() => setIds((c) => (on ? c.filter((id) => id !== p.id) : [...c, p.id]))}>
              <Image source={{ uri: p.images[0] }} style={styles.thumb} />
              <Text style={[typography.heading, styles.flex]}>{on ? '✓ ' : ''}{p.product_name}</Text>
            </Pressable>
          );
        })}

        <Text style={typography.heading}>Catalogue name *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} maxLength={80}
          accessibilityLabel="Catalogue name" />
        <Text style={typography.heading}>Artisan / business name *</Text>
        <TextInput style={styles.input} value={identity} onChangeText={setIdentity} maxLength={100}
          accessibilityLabel="Artisan or business name" />
        <ChipGroup label="Language" options={LANGUAGES} value={language} onChange={setLanguage} />
        <View style={styles.row}>
          <Text style={typography.heading}>Show prices</Text>
          <Switch value={showPrice} onValueChange={setShowPrice}
            trackColor={{ true: colors.primary }} accessibilityLabel="Show prices" />
        </View>
        <Text style={typography.body}>Template: Classic</Text>

        {!!error && <Text style={styles.link}>{error}</Text>}
        <Pressable style={styles.button} onPress={preview}>
          <Text style={styles.buttonText}>Preview Catalogue</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 16, paddingBottom: spacing.xl, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, padding: spacing.sm },
  selected: { borderColor: colors.primary, borderWidth: 2 },
  thumb: { width: 48, height: 48, borderRadius: radii.sm },
  flex: { flex: 1 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.sm, padding: spacing.md, color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  button: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' },
  buttonText: { ...typography.heading, color: colors.onPrimary },
});
