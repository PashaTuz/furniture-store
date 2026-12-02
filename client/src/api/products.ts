import api from "./axios";
import type { Product } from "../types/product";

// Усі запити до /products в одному місці. Їх викликає React Query (див. hooks/useProducts.ts).

export interface ProductFilters {
  search?: string;
  category?: string;
}

export interface CreateProductPayload {
  name: string;
  description: string;
  category: string;
  sizes: { sizeValue: string; price: number }[];
  colors: { imageUrl: string }[];
}

// Порожні фільтри не передаємо, щоб не забруднювати URL (?search=&category=)
export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params: Record<string, string> = {};
  if (filters.search) params.search = filters.search;
  if (filters.category) params.category = filters.category;

  const res = await api.get<Product[]>("/products", { params });
  return res.data;
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await api.get<Product>(`/products/${id}`);
  return res.data;
}

export async function createProduct(payload: CreateProductPayload): Promise<Product> {
  const res = await api.post<Product>("/products", payload);
  return res.data;
}
