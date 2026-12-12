import { Heart, RotateCcw, ShieldCheck, ShoppingBag, SearchX, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { RatingStars } from '@/components/common/RatingStars';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ReviewSection } from '@/components/product/ReviewSection';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/hooks/useCart';
import { useProduct } from '@/hooks/useProducts';
import { useWishlist } from '@/hooks/useWishlist';
import { imageUrl } from '@/lib/api';
import { cn, discountPercent, formatPrice } from '@/lib/utils';

export default function ProductDetails() {
  const { slug = '' } = useParams();
  const { data, isLoading, isError } = useProduct(slug);
  const { addToCart, isAdding } = useCart();
  const wishlist = useWishlist();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div className="grid gap-10 lg:grid-cols-2">
        <Skeleton className="aspect-square" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <EmptyState
        icon={SearchX}
        title="Product not found"
        description="This product may have been removed."
        actionLabel="Back to shop"
        actionTo="/products"
      />
    );
  }

  const { product, related } = data;
  const off = discountPercent(product.price, product.originalPrice);
  const saved = wishlist.ids.has(product._id);
  const soldOut = product.stock === 0;

  return (
    <div>
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link>/
        <Link to="/products" className="hover:text-foreground">Shop</Link>/
        <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-foreground">
          {product.category}
        </Link>
        /<span className="text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-muted">
            <AnimatePresence mode="wait">
              <motion.img
                key={selectedImage}
                src={imageUrl(product.images[selectedImage])}
                alt={product.title}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 size-full object-cover"
              />
            </AnimatePresence>
            {off > 0 && <Badge className="absolute left-4 top-4 bg-primary text-primary-foreground">{off}% off</Badge>}
          </div>
          <div className="mt-4 flex gap-3">
            {product.images.map((image, i) => (
              <button
                key={image}
                onClick={() => setSelectedImage(i)}
                aria-label={`Show image ${i + 1}`}
                className={cn(
                  'size-20 cursor-pointer overflow-hidden rounded-xl border-2 bg-muted transition-colors',
                  i === selectedImage ? 'border-primary' : 'border-transparent hover:border-border'
                )}
              >
                <img src={imageUrl(image)} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">{product.brand}</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{product.title}</h1>

          <div className="mt-3 flex items-center gap-3">
            <RatingStars rating={product.rating} size={18} />
            <span className="font-semibold">{product.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-heading text-4xl font-extrabold">{formatPrice(product.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
                <span className="font-semibold text-success">Save {formatPrice(product.originalPrice - product.price)}</span>
              </>
            )}
          </div>

          <div className="mt-4">
            {soldOut ? (
              <Badge variant="danger">Out of stock</Badge>
            ) : product.stock <= 10 ? (
              <Badge variant="warning">Only {product.stock} left</Badge>
            ) : (
              <Badge variant="success">In stock</Badge>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-muted-foreground">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} max={product.stock} onChange={setQuantity} disabled={soldOut} />
            <Button size="lg" className="flex-1 sm:flex-none sm:px-10" disabled={soldOut || isAdding} onClick={() => addToCart(product._id, quantity)}>
              <ShoppingBag /> {soldOut ? 'Unavailable' : 'Add to cart'}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="size-12 px-0"
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={() => wishlist.toggle(product._id)}
            >
              <Heart className={cn(saved && 'fill-rose-500 text-rose-500')} />
            </Button>
          </div>

          <ul className="mt-8 grid gap-3 rounded-2xl bg-muted/60 p-5 text-sm">
            <li className="flex items-center gap-3"><Truck className="size-4 text-primary" /> Free delivery on orders over Rs. 999</li>
            <li className="flex items-center gap-3"><RotateCcw className="size-4 text-primary" /> Cancel any time before it ships</li>
            <li className="flex items-center gap-3"><ShieldCheck className="size-4 text-primary" /> Cash on delivery available</li>
          </ul>

          {product.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Link key={tag} to={`/products?search=${encodeURIComponent(tag)}`}>
                  <Badge variant="muted" className="hover:bg-accent">#{tag}</Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <ReviewSection slug={product.slug} />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-heading text-2xl font-bold">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
