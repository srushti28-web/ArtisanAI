import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getProducts, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

export default function ProductsScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);

  useFocusEffect(useCallback(() => { getProducts().then(setProducts); }, []));

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={products}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={typography.title}>Products</Text>
          <Pressable onPress={() => router.push('/add-product')} hitSlop={12}>
            <Text style={styles.add}>+ Add</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() => router.push({ pathname: '/products/[id]', params: { id: item.id } })}
        >
          <Text style={typography.heading}>{item.product_name}</Text>
          <Text style={typography.body}>{item.category || 'Uncategorized'} · {item.quantity} units</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 55 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  add: { ...typography.heading, color: colors.primary },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1,
    borderRadius: radii.lg, padding: spacing.md, marginBottom: spacing.md, gap: spacing.xs },
});
