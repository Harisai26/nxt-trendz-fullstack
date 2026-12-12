import { api } from '@/lib/api';
import type { Order } from '@/types';

export const orderService = {
  create: (addressId: string) =>
    api.post<{ order: Order }>('/orders', { addressId, paymentMethod: 'COD' }).then((r) => r.data.order),
  list: () => api.get<{ orders: Order[] }>('/orders').then((r) => r.data.orders),
  get: (id: string) => api.get<{ order: Order }>(`/orders/${id}`).then((r) => r.data.order),
  cancel: (id: string) => api.post<{ order: Order }>(`/orders/${id}/cancel`).then((r) => r.data.order),
};
