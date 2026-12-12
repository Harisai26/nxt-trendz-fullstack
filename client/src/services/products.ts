import { api } from '@/lib/api';
import type { Product, ProductFilters, ProductList, ProductQuery, Review } from '@/types';

export const productService = {
  list: (params: ProductQuery) => api.get<ProductList>('/products', { params }).then((r) => r.data),
  filters: () => api.get<ProductFilters>('/products/filters').then((r) => r.data),
  get: (slug: string) =>
    api.get<{ product: Product; related: Product[] }>(`/products/${slug}`).then((r) => r.data),
  reviews: (slug: string) =>
    api.get<{ reviews: Review[] }>(`/products/${slug}/reviews`).then((r) => r.data.reviews),
  saveReview: (slug: string, data: { rating: number; comment: string }) =>
    api.post(`/products/${slug}/reviews`, data).then((r) => r.data),
};
