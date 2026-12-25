import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/app-theme';
import type { Product } from '../types';

type Props = { product: Product; width: number; onPress: () => void };

export default function ProductCard({ product, width, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.card, { width }]}>
      <Image source={{ uri: product.images[0] }} style={styles.image} />
      <View style={styles.info}>
        <Text style={typography.heading} numberOfLines={2}>{product.product_name}</Text>
        <Text style={typography.body} numberOfLines={1}>{product.category || 'Uncategorized'}</Text>
        <Text style={typography.body}>{product.quantity} units</Text>
        {product.selling_price !== null && <Text style={styles.price}>₹{product.selling_price}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1,
    borderRadius: radii.lg, overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.border },
  info: { padding: spacing.sm, gap: spacing.xs },
  price: { ...typography.heading, color: colors.primary },
});
