import { useLocalSearchParams, useRouter } from 'expo-router';
import ProductForm from '@/features/products/components/product-form';
import { createProduct } from '@/features/products/services/product-mock';

export default function AddProductScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ photoUri?: string }>();

  return (
    <ProductForm
      title="Add Product"
      initialPhotoUri={params.photoUri}
      onSubmit={async (input) => {
        await createProduct(input);
        router.back();
      }}
    />
  );
}



// import { useRouter } from 'expo-router';
// import ProductForm from '@/features/products/components/product-form';
// import { createProduct } from '@/features/products/services/product-mock';

// export default function AddProductScreen() {
//   const router = useRouter();
//   return (
//     <ProductForm title="Add Product"
//       onSubmit={async (input) => { await createProduct(input); router.back(); }} />
//   );
// }
