import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import ProductCard from '@/features/products/components/product-card';
import { getProducts, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

export default function ProductsScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const cardWidth = (useWindowDimensions().width - spacing.lg * 2 - spacing.md) / 2;

  useFocusEffect(useCallback(() => { getProducts().then(setProducts); }, []));

  const categories = ['All', ...new Set(products.map((p) => p.category || 'Uncategorized'))];
  const active = categories.includes(category) ? category : 'All';
  const search = query.trim().toLowerCase();
  const visible = products.filter((p) =>
    (active === 'All' || (p.category || 'Uncategorized') === active) &&
    p.product_name.toLowerCase().includes(search));

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={typography.title}>Products</Text>
        <Pressable style={styles.add} onPress={() => router.push('/add-product')}>
          <Text style={styles.addText}>+ Add Product</Text>
        </Pressable>
      </View>
      <TextInput style={styles.search} value={query} onChangeText={setQuery}
        placeholder="Search products" placeholderTextColor={colors.muted} />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled" contentContainerStyle={styles.chips}>
          {categories.map((item) => (
            <Pressable key={item} onPress={() => setCategory(item)}
              style={[styles.chip, item === active && styles.chipActive]}>
              <Text style={[typography.label, { color: item === active ? colors.onPrimary : colors.text }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={visible}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={typography.body}>No products found.</Text>}
        renderItem={({ item }) => (
          <ProductCard product={item} width={cardWidth}
            onPress={() => router.push({ pathname: '/products/[id]', params: { id: item.id } })} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingTop: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg },
  add: { backgroundColor: colors.primary, borderRadius: radii.sm, padding: spacing.sm },
  addText: { ...typography.label, color: colors.onPrimary },
  search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md,
    padding: spacing.md, margin: spacing.lg, marginBottom: spacing.sm, color: colors.text },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.lg, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.primary },
  column: { gap: spacing.md },
  list: { padding: spacing.lg, gap: spacing.md },
});
