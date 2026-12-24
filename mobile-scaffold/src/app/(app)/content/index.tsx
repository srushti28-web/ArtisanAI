import { useState } from 'react';
import { Text } from 'react-native';
import { getSampleCaption } from '@/features/content/content-mock';
import ProductPicker from '@/features/products/components/product-picker';
import { typography } from '@/theme/app-theme';

export default function ContentScreen() {
  const [id, setId] = useState<string | null>(null);
  const [caption, setCaption] = useState<string | null>(null);

  async function select(productId: string) {
    setId(productId);
    setCaption(await getSampleCaption(productId));
  }

  return (
    <ProductPicker title="AI Content Creation" hint="Select a product to see a sample caption."
      selectedIds={id ? [id] : []} onPress={select}>
      {caption && <Text style={typography.heading} selectable>{caption}</Text>}
    </ProductPicker>
  );
}
