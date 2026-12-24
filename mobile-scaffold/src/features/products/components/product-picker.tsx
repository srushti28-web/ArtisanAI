import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getProducts, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

type Props = {
  title: string;
  hint: string;
  selectedIds: string[];
  onPress: (id: string) => void;
  children?: ReactNode;
};

export default function ProductPicker({ title, hint, selectedIds, onPress, children }: Props) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);

  useFocusEffect(useCallback(() => { getProducts().then(setProducts); }, []));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>
      <Text style={typography.title}>{title}</Text>
      <Text style={typography.body}>{hint}</Text>
      {children}
      {products.map((product) => {
        const selected = selectedIds.includes(product.id);
        return (
          <Pressable key={product.id} style={[styles.card, selected && styles.selected]}
            accessibilityState={{ selected }} onPress={() => onPress(product.id)}>
            <Text style={typography.heading}>{selected ? '✓ ' : ''}{product.product_name}</Text>
            <Text style={typography.body}>{product.category || 'Uncategorized'}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 55, gap: spacing.md },
  back: { ...typography.heading, color: colors.primary },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.md, padding: spacing.md },
  selected: { borderColor: colors.primary, borderWidth: 2 },
});
