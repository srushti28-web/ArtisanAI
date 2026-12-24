import { useState } from 'react';
import { Text } from 'react-native';
import { toggleSelection } from '@/features/catalogue/catalogue-mock';
import ProductPicker from '@/features/products/components/product-picker';
import { typography } from '@/theme/app-theme';

export default function CatalogueScreen() {
  const [ids, setIds] = useState<string[]>([]);

  return (
    <ProductPicker title="Make a Catalogue" hint="Select the products to include."
      selectedIds={ids} onPress={(id) => setIds((current) => toggleSelection(current, id))}>
      <Text style={typography.heading}>{ids.length} selected</Text>
    </ProductPicker>
  );
}
