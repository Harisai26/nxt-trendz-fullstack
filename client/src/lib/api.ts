import axios, { isAxiosError } from 'axios';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';
const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export const api = axios.create({ baseURL: API_URL, withCredentials: true });

export const imageUrl = (path?: string) => {
  if (!path) return '';
  return path.startsWith('http') ? path : `${API_ORIGIN}${path}`;
};

export function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    if (error.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the API running?';
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong';
}

export function getFieldErrors(error: unknown): Record<string, string> {
  return isAxiosError(error) ? (error.response?.data?.errors ?? {}) : {};
}
