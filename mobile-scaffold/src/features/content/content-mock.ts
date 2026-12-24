// Fixed sample text. Uses only the product name, so no facts are invented.
import { getProducts } from '@/features/products/services/product-mock';

export async function getSampleCaption(productId: string): Promise<string | null> {
  const product = (await getProducts()).find((p) => p.id === productId);
  return product ? `Take a look at our ${product.product_name}. Message us to know more.` : null;
}
