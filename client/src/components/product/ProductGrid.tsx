import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';
import { ProductCard } from './ProductCard';

type ProductGridProps = {
  products?: Product[];
  isLoading?: boolean;
  skeletonCount?: number;
  className?: string;
};

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}

export function ProductGrid({ products, isLoading, skeletonCount = 8, className }: ProductGridProps) {
  return (
    <div className={cn('grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4', className)}>
      {isLoading
        ? Array.from({ length: skeletonCount }, (_, i) => <ProductCardSkeleton key={i} />)
        : products?.map((product, i) => <ProductCard key={product._id} product={product} index={i} />)}
    </div>
  );
}
