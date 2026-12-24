// M1 only: in-memory data. Resets when the app reloads. No network.
export type Product = {
  id: string;
  product_name: string;
  category: string | null;
  quantity: number;
};

let products: Product[] = [
  { id: '1', product_name: 'Terracotta Vase', category: 'Pottery', quantity: 12 },
  { id: '2', product_name: 'Bandhani Dupatta', category: 'Textiles', quantity: 4 },
  { id: '3', product_name: 'Bamboo Basket', category: 'Bamboo craft', quantity: 0 },
];

export async function getProducts(): Promise<Product[]> {
  return [...products];
}

export async function createProduct(input: Omit<Product, 'id'>): Promise<Product> {
  const product = { ...input, id: String(Date.now()) };
  products = [product, ...products];
  return product;
}
