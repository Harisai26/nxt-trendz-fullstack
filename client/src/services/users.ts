import { api } from '@/lib/api';
import type { Address, AddressInput, User } from '@/types';

type AddressesResponse = { addresses: Address[] };

export const userService = {
  updateProfile: (name: string) => api.patch<{ user: User }>('/users/me', { name }).then((r) => r.data.user),
  addAddress: (data: AddressInput) =>
    api.post<AddressesResponse>('/users/addresses', data).then((r) => r.data.addresses),
  updateAddress: (id: string, data: AddressInput) =>
    api.put<AddressesResponse>(`/users/addresses/${id}`, data).then((r) => r.data.addresses),
  removeAddress: (id: string) =>
    api.delete<AddressesResponse>(`/users/addresses/${id}`).then((r) => r.data.addresses),
};
