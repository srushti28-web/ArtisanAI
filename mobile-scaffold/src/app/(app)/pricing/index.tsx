import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import ChipGroup from '@/features/content/chip-group';
import { COST_MODES, calculate, validate, type CostMode, type PricingForm,
  type PricingInput, type PricingResult } from '@/features/pricing/calculate';
import { savePricing } from '@/features/pricing/pricing-mock';
import ResultCards from '@/features/pricing/result-cards';
import { getProducts, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

const EMPTY: PricingForm = { material: '', labour: '', other: '', quantity: '1',
  margin: '', discount: '', commission: '' };

export default function PricingScreen() {
  const router = useRouter();
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState(productId ?? '');
  const [mode, setMode] = useState<CostMode>('Per unit');
  const [form, setForm] = useState<PricingForm>(EMPTY);
  const [output, setOutput] = useState<{ input: PricingInput; result: PricingResult } | null>(null);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);

  useFocusEffect(useCallback(() => { getProducts().then(setProducts); }, []));

  const product = products.find((p) => p.id === selectedId);

  function reset() {
    setOutput(null);
    setMessage('');
    setSaved(false);
  }

  function run() {
    reset();
    if (!product) return setMessage('Select a product first.');
    const checked = validate(form, mode);
    if (checked.error !== null) return setMessage(checked.error);
    setOutput({ input: checked.input, result: calculate(checked.input) });
  }

  async function save() {
    if (!product || !output || saved) return;
    setSaved(true);
    await savePricing({ productId: product.id, productName: product.product_name, ...output });
    setMessage('Saved to pricing history.');
  }

  const suffix = mode === 'Per unit' ? 'per unit (₹)' : 'per batch (₹)';
  const fields: [keyof PricingForm, string][] = [
    ['material', `Raw/material cost ${suffix} *`],
    ['labour', `Labour cost ${suffix}`],
    ['other', `Other expenses ${suffix}`],
    ['quantity', 'Batch quantity *'],
    ['margin', 'Desired profit margin (% of sale) *'],
    ['discount', 'Discount (%)'],
    ['commission', 'Platform commission (%)'],
  ];

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.link}>← Back</Text>
        </Pressable>
        <Text style={typography.title}>Smart Pricing</Text>
        <Pressable onPress={() => router.push('/pricing/history')}>
          <Text style={styles.link}>View pricing history</Text>
        </Pressable>

        <Text style={typography.heading}>Product</Text>
        {products.length === 0 && <Text style={typography.body}>Add a product first.</Text>}
        {products.map((p) => (
          <Pressable key={p.id} accessibilityState={{ selected: p.id === selectedId }}
            onPress={() => { setSelectedId(p.id); reset(); }}
            style={[styles.card, p.id === selectedId && styles.selected]}>
            <Text style={typography.heading}>{p.id === selectedId ? '✓ ' : ''}{p.product_name}</Text>
          </Pressable>
        ))}

        <ChipGroup label="Enter costs" options={COST_MODES} value={mode}
          onChange={(value) => { setMode(value); reset(); }} />
        {fields.map(([key, label]) => (
          <View key={key} style={styles.field}>
            <Text style={typography.heading}>{label}</Text>
            <TextInput style={styles.input} accessibilityLabel={label} value={form[key]}
              keyboardType={key === 'quantity' ? 'number-pad' : 'decimal-pad'}
              onChangeText={(value) => { setForm((f) => ({ ...f, [key]: value })); reset(); }} />
          </View>
        ))}

        <Pressable style={styles.button} onPress={run}>
          <Text style={styles.buttonText}>Calculate</Text>
        </Pressable>
        {!!message && <Text style={styles.link}>{message}</Text>}
        {output && (
          <>
            <Text style={typography.body}>
              Temporary estimate. Prices are before discount and allow for discount and commission.
            </Text>
            <ResultCards result={output.result} />
            <Pressable style={[styles.button, saved && styles.disabled]} onPress={save} disabled={saved}>
              <Text style={styles.buttonText}>Save Pricing</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 55, paddingBottom: spacing.xl, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.md, padding: spacing.md },
  selected: { borderColor: colors.primary, borderWidth: 2 },
  field: { gap: spacing.sm },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.sm, padding: spacing.md, color: colors.text },
  button: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' },
  buttonText: { ...typography.heading, color: colors.onPrimary },
  disabled: { opacity: 0.6 },
});
