import { api } from '@/lib/api';
import type { Product } from '@/types';

type WishlistResponse = { products: Product[] };

export const wishlistService = {
  get: () => api.get<WishlistResponse>('/wishlist').then((r) => r.data),
  add: (productId: string) => api.post<WishlistResponse>(`/wishlist/${productId}`).then((r) => r.data),
  remove: (productId: string) => api.delete<WishlistResponse>(`/wishlist/${productId}`).then((r) => r.data),
  moveToCart: (productId: string) =>
    api.post<WishlistResponse>(`/wishlist/${productId}/move-to-cart`).then((r) => r.data),
};
