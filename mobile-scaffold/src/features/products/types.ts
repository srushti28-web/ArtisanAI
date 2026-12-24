// Field names match the existing backend API.
export interface Product {
  id: string;
  product_name: string;
  category: string | null;
  quantity: number;
  description: string | null;
  materials: string | null;
  selling_price: number | null;
  images: string[];
}
export type ProductInput = Omit<Product, 'id'>;
