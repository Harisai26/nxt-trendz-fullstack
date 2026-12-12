import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/api';
import { cartService } from '@/services/cart';
import { useAppSelector } from '@/store/hooks';
import type { CartSummary } from '@/types';
import { useRequireLogin } from './useRequireLogin';

export function useCart() {
  const user = useAppSelector((state) => state.auth.user);
  const queryClient = useQueryClient();
  const requireLogin = useRequireLogin();

  const query = useQuery({ queryKey: ['cart'], queryFn: cartService.get, enabled: !!user });

  const saveCart = (data: CartSummary) => queryClient.setQueryData(['cart'], data);
  const showError = (error: unknown) => toast.error(getErrorMessage(error));

  const add = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartService.add(productId, quantity),
    onSuccess: (data) => {
      saveCart(data);
      toast.success('Added to cart');
    },
    onError: showError,
  });

  const setQuantity = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartService.setQuantity(productId, quantity),
    onSuccess: saveCart,
    onError: showError,
  });

  const remove = useMutation({
    mutationFn: cartService.remove,
    onSuccess: (data) => {
      saveCart(data);
      toast.success('Removed from cart');
    },
    onError: showError,
  });

  const addToCart = (productId: string, quantity = 1) => {
    if (requireLogin()) add.mutate({ productId, quantity });
  };

  return {
    cart: query.data,
    isLoading: query.isLoading,
    itemCount: query.data?.itemCount ?? 0,
    addToCart,
    isAdding: add.isPending,
    setQuantity,
    remove,
  };
}
