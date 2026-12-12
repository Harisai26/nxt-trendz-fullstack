import { Heart } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { ProductCard, } from '@/components/product/ProductCard';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Button } from '@/components/ui/button';
import { useWishlist } from '@/hooks/useWishlist';

export default function Wishlist() {
  const { products, isLoading, moveToCart } = useWishlist();

  if (isLoading) return <ProductGrid isLoading skeletonCount={4} />;

  if (products.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Tap the heart on any product to save it here for later."
        actionLabel="Discover products"
        actionTo="/products"
      />
    );
  }

  return (
    <div>
      <PageHeader title="My wishlist" subtitle={`${products.length} saved item${products.length === 1 ? '' : 's'}`} />
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {products.map((product, i) => (
          <div key={product._id} className="flex flex-col gap-3">
            <ProductCard product={product} index={i} />
            <Button
              variant="outline"
              disabled={product.stock === 0 || moveToCart.isPending}
              onClick={() => moveToCart.mutate(product._id)}
            >
              {product.stock === 0 ? 'Out of stock' : 'Move to cart'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
