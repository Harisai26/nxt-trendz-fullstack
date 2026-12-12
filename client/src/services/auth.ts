import { api } from '@/lib/api';
import type { User } from '@/types';

export type LoginInput = { email: string; password: string };
export type RegisterInput = LoginInput & { name: string };

export const authService = {
  register: (data: RegisterInput) => api.post<{ user: User }>('/auth/register', data).then((r) => r.data.user),
  login: (data: LoginInput) => api.post<{ user: User }>('/auth/login', data).then((r) => r.data.user),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<{ user: User }>('/auth/me').then((r) => r.data.user),
};
