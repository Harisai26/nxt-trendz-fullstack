import { Badge } from '@/components/ui/badge';
import type { OrderStatus } from '@/types';

const styles: Record<OrderStatus, { label: string; variant: 'soft' | 'warning' | 'success' | 'danger' | 'muted' }> = {
  placed: { label: 'Placed', variant: 'soft' },
  confirmed: { label: 'Confirmed', variant: 'soft' },
  shipped: { label: 'Shipped', variant: 'warning' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, variant } = styles[status];
  return <Badge variant={variant}>{label}</Badge>;
}
