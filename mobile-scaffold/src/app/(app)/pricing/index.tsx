import { useState } from 'react';
import { Text } from 'react-native';
import { getSamplePrice } from '@/features/pricing/pricing-mock';
import ProductPicker from '@/features/products/components/product-picker';
import { typography } from '@/theme/app-theme';

export default function PricingScreen() {
  const [id, setId] = useState<string | null>(null);
  const price = id ? getSamplePrice(id) : null;

  return (
    <ProductPicker title="Smart Pricing" hint="Select a product to see a sample price."
      selectedIds={id ? [id] : []} onPress={setId}>
      {id && (
        <Text style={typography.heading}>
          {price === null ? 'No sample price yet' : `Sample price: ₹${price}`}
        </Text>
      )}
    </ProductPicker>
  );
}
