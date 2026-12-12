import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/api';
import { orderService } from '@/services/orders';
import { useAppSelector } from '@/store/hooks';

export const useOrders = () => {
  const user = useAppSelector((state) => state.auth.user);
  return useQuery({ queryKey: ['orders'], queryFn: orderService.list, enabled: !!user });
};

export const useOrder = (id: string) =>
  useQuery({ queryKey: ['order', id], queryFn: () => orderService.get(id) });

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: orderService.cancel,
    onSuccess: (order) => {
      queryClient.setQueryData(['order', order._id], order);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Order cancelled');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};
