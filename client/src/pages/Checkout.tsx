import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CreditCard, MapPin, Plus, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AddressDialog } from '@/components/common/AddressDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/hooks/useCart';
import { getErrorMessage, imageUrl } from '@/lib/api';
import { cn, formatPrice } from '@/lib/utils';
import { orderService } from '@/services/orders';
import { selectAddress } from '@/store/checkoutSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { OrderSummary } from './Cart';

export default function Checkout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addresses = useAppSelector((state) => state.auth.user?.addresses ?? []);
  const selectedId = useAppSelector((state) => state.checkout.addressId);
  const { cart, isLoading } = useCart();
  const [dialogOpen, setDialogOpen] = useState(false);

  const activeId =
    addresses.find((a) => a._id === selectedId)?._id ?? addresses.find((a) => a.isDefault)?._id ?? addresses[0]?._id;

  useEffect(() => {
    if (activeId && activeId !== selectedId) dispatch(selectAddress(activeId));
  }, [activeId, selectedId, dispatch]);

  const placeOrder = useMutation({
    mutationFn: () => orderService.create(activeId as string),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate(`/orders/${order._id}/confirmation`, { replace: true });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!placeOrder.isSuccess && (!cart || cart.items.length === 0)) return <Navigate to="/cart" replace />;
  if (!cart) return null;

  return (
    <div>
      <PageHeader title="Checkout" subtitle="Choose where to deliver and how to pay." />

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-8">
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold">
                <MapPin className="size-5 text-primary" /> Delivery address
              </h2>
              <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
                <Plus /> Add new
              </Button>
            </div>

            {addresses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
                You have no saved addresses yet. Add one to continue.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((address) => (
                  <button
                    key={address._id}
                    onClick={() => dispatch(selectAddress(address._id))}
                    className={cn(
                      'relative cursor-pointer rounded-xl border-2 p-4 text-left text-sm transition-colors',
                      address._id === activeId ? 'border-primary bg-accent/50' : 'border-border hover:border-primary/40'
                    )}
                  >
                    {address._id === activeId && <CheckCircle2 className="absolute right-3 top-3 size-5 text-primary" />}
                    <p className="font-semibold">{address.fullName}</p>
                    <p className="mt-1 text-muted-foreground">
                      {address.line1}
                      {address.line2 ? `, ${address.line2}` : ''}
                    </p>
                    <p className="text-muted-foreground">
                      {address.city}, {address.state} {address.pincode}
                    </p>
                    <p className="mt-1 text-muted-foreground">{address.phone}</p>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-bold">
              <Wallet className="size-5 text-primary" /> Payment method
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border-2 border-primary bg-accent/50 p-4">
                <CheckCircle2 className="size-5 text-primary" />
                <div>
                  <p className="font-semibold">Cash on delivery</p>
                  <p className="text-sm text-muted-foreground">Pay when your order arrives.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-border p-4 opacity-60">
                <CreditCard className="size-5" />
                <div>
                  <p className="font-semibold">Card, UPI and netbanking</p>
                  <p className="text-sm text-muted-foreground">Razorpay test mode is coming soon.</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="sticky top-24 rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 font-heading text-lg font-bold">Order summary</h2>
          <ul className="mb-5 max-h-60 space-y-3 overflow-y-auto">
            {cart.items.map(({ product, quantity }) => (
              <li key={product._id} className="flex items-center gap-3 text-sm">
                <img src={imageUrl(product.images[0])} alt="" className="size-12 rounded-lg bg-muted object-cover" />
                <span className="line-clamp-1 flex-1">{product.title}</span>
                <span className="text-muted-foreground">x{quantity}</span>
                <span className="font-medium">{formatPrice(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <OrderSummary {...cart} />
          <Button
            size="lg"
            className="mt-5 w-full"
            disabled={!activeId || placeOrder.isPending}
            onClick={() => placeOrder.mutate()}
          >
            {placeOrder.isPending ? 'Placing order...' : `Place order - ${formatPrice(cart.total)}`}
          </Button>
          {!activeId && <p className="mt-2 text-center text-xs text-muted-foreground">Add an address to place your order.</p>}
        </aside>
      </div>

      <AddressDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={(list) => dispatch(selectAddress(list[list.length - 1]._id))}
      />
    </div>
  );
}
