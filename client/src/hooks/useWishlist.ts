import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/api';
import { wishlistService } from '@/services/wishlist';
import { useAppSelector } from '@/store/hooks';
import type { Product } from '@/types';
import { useRequireLogin } from './useRequireLogin';

export function useWishlist() {
  const user = useAppSelector((state) => state.auth.user);
  const queryClient = useQueryClient();
  const requireLogin = useRequireLogin();

  const query = useQuery({ queryKey: ['wishlist'], queryFn: wishlistService.get, enabled: !!user });
  const products = useMemo(() => query.data?.products ?? [], [query.data]);
  const ids = useMemo(() => new Set(products.map((p) => p._id)), [products]);

  const saveWishlist = (data: { products: Product[] }) => queryClient.setQueryData(['wishlist'], data);
  const showError = (error: unknown) => toast.error(getErrorMessage(error));

  const add = useMutation({
    mutationFn: wishlistService.add,
    onSuccess: (data) => {
      saveWishlist(data);
      toast.success('Saved to wishlist');
    },
    onError: showError,
  });

  const remove = useMutation({
    mutationFn: wishlistService.remove,
    onSuccess: (data) => {
      saveWishlist(data);
      toast.success('Removed from wishlist');
    },
    onError: showError,
  });

  const moveToCart = useMutation({
    mutationFn: wishlistService.moveToCart,
    onSuccess: (data) => {
      saveWishlist(data);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Moved to cart');
    },
    onError: showError,
  });

  const toggle = (productId: string) => {
    if (!requireLogin()) return;
    if (ids.has(productId)) remove.mutate(productId);
    else add.mutate(productId);
  };

  return { products, ids, isLoading: query.isLoading, toggle, remove, moveToCart };
}
