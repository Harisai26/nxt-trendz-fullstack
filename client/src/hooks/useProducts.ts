import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { productService } from '@/services/products';
import type { ProductQuery } from '@/types';

export const useProducts = (params: ProductQuery) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => productService.list(params),
    placeholderData: keepPreviousData,
  });

export const useProductFilters = () =>
  useQuery({ queryKey: ['filters'], queryFn: productService.filters, staleTime: 5 * 60 * 1000 });

export const useProduct = (slug: string) =>
  useQuery({ queryKey: ['product', slug], queryFn: () => productService.get(slug) });
