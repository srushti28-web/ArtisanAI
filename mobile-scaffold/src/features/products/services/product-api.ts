
import { apiRequest } from '@/lib/api';

export interface Product {
  id: string;
  product_name: string;
  category: string | null;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProductData {
  product_name: string;
  category?: string | null;
  quantity: number;
}

export interface UpdateProductData {
  product_name?: string;
  category?: string | null;
  quantity?: number;
}

export async function createProduct(
  data: CreateProductData
): Promise<Product> {
  return apiRequest<Product>('/api/v1/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getProducts(): Promise<Product[]> {
  return apiRequest<Product[]>('/api/v1/products', {
    method: 'GET',
  });
}

export async function getProductById(
  id: string
): Promise<Product> {
  return apiRequest<Product>(`/api/v1/products/${id}`, {
    method: 'GET',
  });
}

export async function updateProduct(
  id: string,
  data: UpdateProductData
): Promise<Product> {
  return apiRequest<Product>(`/api/v1/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteProduct(
  id: string
): Promise<void> {
  return apiRequest<void>(`/api/v1/products/${id}`, {
    method: 'DELETE',
  });
}
