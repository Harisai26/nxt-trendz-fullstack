import { api } from '@/lib/api';
import type { CartSummary } from '@/types';

export const cartService = {
  get: () => api.get<CartSummary>('/cart').then((r) => r.data),
  add: (productId: string, quantity: number) =>
    api.post<CartSummary>('/cart/items', { productId, quantity }).then((r) => r.data),
  setQuantity: (productId: string, quantity: number) =>
    api.patch<CartSummary>(`/cart/items/${productId}`, { quantity }).then((r) => r.data),
  remove: (productId: string) => api.delete<CartSummary>(`/cart/items/${productId}`).then((r) => r.data),
};
