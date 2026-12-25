import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import PlaceholderScreen from '@/components/placeholder-screen';
import ProductForm from '@/features/products/components/product-form';
import { getProductById, updateProduct, type Product } from '@/features/products/services/product-mock';

export default function EditProductScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>();

  useEffect(() => { getProductById(id).then(setProduct); }, [id]);

  if (!product) {
    return <PlaceholderScreen title="Edit Product" back
      note={product === null ? 'Product not found.' : 'Loading...'} />;
  }
  return (
    <ProductForm title="Edit Product" initial={product}
      onSubmit={async (input) => { await updateProduct(id, input); router.back(); }} />
  );
}
