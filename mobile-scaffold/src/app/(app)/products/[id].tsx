import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getProducts, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

const LINKS = [
  { label: 'Smart Pricing', href: '/pricing' },
  { label: 'AI Content Creation', href: '/content' },
  { label: 'Make a Catalogue', href: '/catalogue' },
] as const;

export default function ProductDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product>();

  useEffect(() => {
    getProducts().then((all) => setProduct(all.find((p) => p.id === id)));
  }, [id]);

  return (
    <View style={styles.screen}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.link}>← Back</Text>
      </Pressable>
      <Text style={typography.title}>{product?.product_name ?? 'Product not found'}</Text>
      {product && (
        <Text style={typography.body}>{product.category || 'Uncategorized'} · {product.quantity} units</Text>
      )}
      {LINKS.map((item) => (
        <Pressable key={item.href} style={styles.card} onPress={() => router.push(item.href)}>
          <Text style={styles.link}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, paddingTop: 55, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  card: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md },
});
