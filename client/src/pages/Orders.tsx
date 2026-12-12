import { Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { OrderStatusBadge } from '@/components/common/OrderStatusBadge';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useOrders } from '@/hooks/useOrders';
import { imageUrl } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/utils';

export default function Orders() {
  const { data: orders, isLoading } = useOrders();

  if (isLoading) {
    return <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div>;
  }

  if (!orders || orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="When you place an order, it will show up here."
        actionLabel="Start shopping"
        actionTo="/products"
      />
    );
  }

  return (
    <div>
      <PageHeader title="My orders" subtitle={`${orders.length} order${orders.length === 1 ? '' : 's'}`} />
      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order._id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-semibold">#{order._id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <div className="mt-4 flex items-center gap-2">
              {order.items.slice(0, 4).map((item) => (
                <img
                  key={item.product}
                  src={imageUrl(item.image)}
                  alt={item.title}
                  className="size-14 rounded-lg bg-muted object-cover"
                />
              ))}
              {order.items.length > 4 && (
                <span className="flex size-14 items-center justify-center rounded-lg bg-muted text-sm font-medium">
                  +{order.items.length - 4}
                </span>
              )}
              <p className="ml-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                {order.items.map((i) => i.title).join(', ')}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <p className="font-bold">{formatPrice(order.total)}</p>
              <Button asChild variant="outline" size="sm">
                <Link to={`/orders/${order._id}`}>View details</Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
