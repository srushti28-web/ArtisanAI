// Mock only: in-memory, resets on reload, no network. Images are colour swatches.
import type { Product, ProductInput } from '../types';

export type { Product, ProductInput };

const CLAY = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGPYmuqGFTEMLQkAfoZYAXR0bkAAAAAASUVORK5CYII=';
const INDIGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGOw8+nBihiGlgQAFN1Fga44vnUAAAAASUVORK5CYII=';
const BAMBOO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGM4siQFK2IYWhIAB2tzAYGGcxsAAAAASUVORK5CYII=';

const extra = { description: null, materials: null };
let products: Product[] = [
  { ...extra, id: '1', product_name: 'Terracotta Vase', category: 'Pottery', quantity: 12, selling_price: 450, images: [CLAY, BAMBOO] },
  { ...extra, id: '2', product_name: 'Bandhani Dupatta', category: 'Textiles', quantity: 4, selling_price: 1200, images: [INDIGO] },
  { ...extra, id: '3', product_name: 'Bamboo Basket', category: 'Bamboo craft', quantity: 0, selling_price: null, images: [BAMBOO] },
];

export async function getProducts(): Promise<Product[]> {
  return [...products];
}

export async function getProductById(id: string): Promise<Product | null> {
  return products.find((p) => p.id === id) ?? null;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const product = { ...input, id: String(Date.now()) };
  products = [product, ...products];
  return product;
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product> {
  if (!products.some((p) => p.id === id)) throw new Error('Product not found.');
  const updated = { ...input, id };
  products = products.map((p) => (p.id === id ? updated : p));
  return updated;
}

export async function deleteProduct(id: string): Promise<void> {
  products = products.filter((p) => p.id !== id);
}
