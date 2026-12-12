import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useOrder } from '@/hooks/useOrders';
import { formatPrice } from '@/lib/utils';

export default function OrderConfirmation() {
  const { id = '' } = useParams();
  const { data: order, isLoading } = useOrder(id);

  if (isLoading) return <Skeleton className="mx-auto h-96 max-w-xl" />;
  if (!order) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">We could not find that order.</p>
        <Button asChild className="mt-4"><Link to="/orders">View my orders</Link></Button>
      </div>
    );
  }

  const address = order.shippingAddress;

  return (
    <div className="mx-auto max-w-xl py-8 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14 }}
        className="mx-auto flex size-20 items-center justify-center rounded-full bg-success text-white"
      >
        <Check className="size-10" strokeWidth={3} />
      </motion.div>
      <h1 className="mt-6 font-heading text-3xl font-extrabold">Order placed!</h1>
      <p className="mt-2 text-muted-foreground">
        Thanks for shopping with us. Your order <span className="font-mono font-semibold text-foreground">#{order._id.slice(-8).toUpperCase()}</span> is on its way to being packed.
      </p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-left text-sm">
        <div className="flex justify-between py-1">
          <span className="text-muted-foreground">Items</span>
          <span>{order.items.reduce((n, i) => n + i.quantity, 0)}</span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-muted-foreground">Payment</span>
          <span>Cash on delivery</span>
        </div>
        <div className="flex justify-between py-1 text-base font-bold">
          <span>Total to pay</span>
          <span>{formatPrice(order.total)}</span>
        </div>
        <div className="mt-4 border-t border-border pt-4">
          <p className="font-semibold">Delivering to</p>
          <p className="mt-1 text-muted-foreground">
            {address.fullName}, {address.line1}
            {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} {address.pincode}
          </p>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Button asChild><Link to={`/orders/${order._id}`}>View order</Link></Button>
        <Button asChild variant="outline"><Link to="/products">Keep shopping</Link></Button>
      </div>
    </div>
  );
}
