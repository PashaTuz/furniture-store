import api from "./axios";
import type { Product } from "../types/product";

// Усі запити до /products в одному місці. Їх викликає React Query (див. hooks/useProducts.ts).

export interface CreateProductPayload {
  name: string;
  description: string;
  category: string;
  sizes: { sizeValue: string; price: number }[];
  colors: { imageUrl: string }[];
}

export async function fetchProducts(): Promise<Product[]> {
  const res = await api.get<Product[]>("/products");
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
