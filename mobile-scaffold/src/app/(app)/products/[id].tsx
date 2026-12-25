import { useCallback, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import PlaceholderScreen from '@/components/placeholder-screen';
import { deleteProduct, getProductById, type Product } from '@/features/products/services/product-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

export default function ProductDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>();
  const width = useWindowDimensions().width - spacing.lg * 2;

  useFocusEffect(useCallback(() => { getProductById(id).then(setProduct); }, [id]));

  if (!product) {
    return <PlaceholderScreen title="Product Details" back
      note={product === null ? 'Product not found.' : 'Loading...'} />;
  }

  function confirmDelete() {
    Alert.alert('Delete product?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive',
        onPress: async () => { await deleteProduct(id); router.back(); } },
    ]);
  }

  const sections = [
    ['Category', product.category || 'Uncategorized'],
    ['Available quantity', `${product.quantity} units`],
    ['Selling price', product.selling_price === null ? 'Not set' : `₹${product.selling_price}`],
    ['Description', product.description || 'Not added'],
    ['Materials used', product.materials || 'Not added'],
  ];
  const actions = [
    { label: 'Edit Product', run: () => router.push({ pathname: '/products/edit/[id]', params: { id } }) },
    { label: 'AI Content Creation', run: () => router.push({ pathname: '/content', params: { productId: id } }) },
    { label: 'Smart Pricing', run: () => router.push({ pathname: '/pricing', params: { productId: id } }) },
    { label: 'Make a Catalogue', run: () => router.push('/catalogue') },
    { label: 'Delete Product', run: confirmDelete },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.link}>← Back</Text>
      </Pressable>
      <ScrollView horizontal pagingEnabled style={{ width }}>
        {product.images.map((uri) => (
          <Image key={uri} source={{ uri }} style={[styles.image, { width }]} />
        ))}
      </ScrollView>
      {product.images.length > 1 && (
        <Text style={typography.body}>Swipe to see {product.images.length} photos</Text>
      )}
      <Text style={typography.title}>{product.product_name}</Text>
      {sections.map(([label, value]) => (
        <View key={label} style={styles.card}>
          <Text style={typography.label}>{label}</Text>
          <Text style={typography.body}>{value}</Text>
        </View>
      ))}
      {actions.map((action) => (
        <Pressable key={action.label} style={styles.card} onPress={action.run}>
          <Text style={[styles.link, action.run === confirmDelete && styles.danger]}>{action.label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 16, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  danger: { color: '#A33A2B' },
  image: { aspectRatio: 1, borderRadius: radii.lg },
  card: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, gap: spacing.xs },
});
