import { ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/hooks/useCart';
import { imageUrl } from '@/lib/api';
import { FREE_DELIVERY_ABOVE } from '@/lib/constants';
import { formatPrice } from '@/lib/utils';

export function OrderSummary({
  subtotal,
  discount,
  deliveryCharge,
  total,
}: {
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
}) {
  const row = 'flex items-center justify-between text-sm';
  return (
    <div className="space-y-3">
      <div className={row}>
        <span className="text-muted-foreground">Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className={row}>
        <span className="text-muted-foreground">Discount</span>
        <span className="text-success">- {formatPrice(discount)}</span>
      </div>
      <div className={row}>
        <span className="text-muted-foreground">Delivery</span>
        <span>{deliveryCharge === 0 ? 'Free' : formatPrice(deliveryCharge)}</span>
      </div>
      <div className="flex items-center justify-between border-t border-border pt-3 text-lg font-bold">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </div>
  );
}

export default function Cart() {
  const navigate = useNavigate();
  const { cart, isLoading, setQuantity, remove } = useCart();

  if (isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Looks like you have not added anything yet. Find something you like."
        actionLabel="Start shopping"
        actionTo="/products"
      />
    );
  }

  const payable = cart.total - cart.deliveryCharge;
  const remaining = FREE_DELIVERY_ABOVE - payable;
  const progress = Math.min(100, (payable / FREE_DELIVERY_ABOVE) * 100);

  return (
    <div>
      <PageHeader title="Shopping cart" subtitle={`${cart.itemCount} item${cart.itemCount === 1 ? '' : 's'}`} />

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4 text-sm">
            {remaining > 0 ? (
              <p>Add <strong>{formatPrice(remaining)}</strong> more to get free delivery.</p>
            ) : (
              <p className="font-medium text-success">You have unlocked free delivery.</p>
            )}
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {cart.items.map(({ product, quantity }) => (
            <article key={product._id} className="flex gap-4 rounded-2xl border border-border bg-card p-4">
              <Link to={`/products/${product.slug}`} className="size-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28">
                <img src={imageUrl(product.images[0])} alt={product.title} className="size-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brand}</p>
                    <Link to={`/products/${product.slug}`} className="line-clamp-1 font-semibold hover:text-primary">
                      {product.title}
                    </Link>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${product.title}`}
                    className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => remove.mutate(product._id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <QuantityStepper
                    value={quantity}
                    max={product.stock}
                    disabled={setQuantity.isPending}
                    onChange={(value) => setQuantity.mutate({ productId: product._id, quantity: value })}
                  />
                  <div className="text-right">
                    <p className="text-lg font-bold">{formatPrice(product.price * quantity)}</p>
                    {quantity > 1 && <p className="text-xs text-muted-foreground">{formatPrice(product.price)} each</p>}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside className="sticky top-24 rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-5 font-heading text-lg font-bold">Order summary</h2>
          <OrderSummary {...cart} />
          {cart.discount > 0 && (
            <p className="mt-4 rounded-lg bg-success/10 p-3 text-center text-sm font-medium text-success">
              You are saving {formatPrice(cart.discount)} on this order
            </p>
          )}
          <Button size="lg" className="mt-5 w-full" onClick={() => navigate('/checkout')}>
            Proceed to checkout
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full">
            <Link to="/products">Continue shopping</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
