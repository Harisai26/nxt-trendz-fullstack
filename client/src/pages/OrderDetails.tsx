import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { OrderStatusBadge } from '@/components/common/OrderStatusBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCancelOrder, useOrder } from '@/hooks/useOrders';
import { imageUrl } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/utils';
import { OrderSummary } from './Cart';

export default function OrderDetails() {
  const { id = '' } = useParams();
  const { data: order, isLoading } = useOrder(id);
  const cancel = useCancelOrder();

  if (isLoading) return <Skeleton className="h-96" />;
  if (!order) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">We could not find that order.</p>
        <Button asChild className="mt-4"><Link to="/orders">Back to orders</Link></Button>
      </div>
    );
  }

  const canCancel = order.status === 'placed' || order.status === 'confirmed';
  const address = order.shippingAddress;

  const handleCancel = () => {
    if (window.confirm('Cancel this order? This cannot be undone.')) cancel.mutate(order._id);
  };

  return (
    <div>
      <Link to="/orders" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All orders
      </Link>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="mt-1 text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          {canCancel && (
            <Button variant="destructive" size="sm" disabled={cancel.isPending} onClick={handleCancel}>
              Cancel order
            </Button>
          )}
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 font-heading text-lg font-bold">Items</h2>
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.product} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <img src={imageUrl(item.image)} alt="" className="size-16 rounded-xl bg-muted object-cover" />
                <div className="flex-1">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(item.price)} x {item.quantity}
                  </p>
                </div>
                <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 font-heading text-lg font-bold">Payment summary</h2>
            <OrderSummary {...order} />
            <p className="mt-4 text-sm text-muted-foreground">
              Cash on delivery - payment {order.paymentStatus}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 text-sm">
            <h2 className="mb-3 font-heading text-lg font-bold">Delivery address</h2>
            <p className="font-semibold">{address.fullName}</p>
            <p className="text-muted-foreground">
              {address.line1}
              {address.line2 ? `, ${address.line2}` : ''}
            </p>
            <p className="text-muted-foreground">
              {address.city}, {address.state} {address.pincode}
            </p>
            <p className="mt-1 text-muted-foreground">{address.phone}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
