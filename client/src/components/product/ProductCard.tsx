import { Heart, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { imageUrl } from '@/lib/api';
import { cn, discountPercent, formatPrice } from '@/lib/utils';
import type { Product } from '@/types';

type ProductCardProps = {
  product: Product;
  index?: number;
};

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, isAdding } = useCart();
  const wishlist = useWishlist();
  const saved = wishlist.ids.has(product._id);
  const off = discountPercent(product.price, product.originalPrice);
  const soldOut = product.stock === 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg"
    >
      <Link to={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-muted">
        <img
          src={imageUrl(product.images[0])}
          alt={product.title}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {off > 0 && <Badge className="absolute left-3 top-3 bg-primary text-primary-foreground">{off}% off</Badge>}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 text-sm font-semibold">
            Out of stock
          </div>
        )}
      </Link>

      <button
        type="button"
        aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        onClick={() => wishlist.toggle(product._id)}
        className="absolute right-3 top-3 flex size-9 cursor-pointer items-center justify-center rounded-full bg-background/90 shadow-sm transition-transform hover:scale-110"
      >
        <Heart className={cn('size-4', saved && 'fill-rose-500 text-rose-500')} />
      </button>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{product.brand}</p>
        <Link to={`/products/${product.slug}`} className="mt-1 line-clamp-1 font-semibold hover:text-primary">
          {product.title}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5 text-sm">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium">{product.rating.toFixed(1)}</span>
          <span className="text-muted-foreground">({product.reviewCount})</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <span className="text-lg font-bold">{formatPrice(product.price)}</span>
            {off > 0 && (
              <span className="ml-2 text-sm text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <Button
            size="icon"
            variant="secondary"
            aria-label={`Add ${product.title} to cart`}
            disabled={soldOut || isAdding}
            onClick={() => addToCart(product._id)}
            className="size-9 shrink-0 hover:bg-primary hover:text-primary-foreground"
          >
            <ShoppingBag />
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
