import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AddressDialog } from '@/components/common/AddressDialog';
import { OrderStatusBadge } from '@/components/common/OrderStatusBadge';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useOrders } from '@/hooks/useOrders';
import { useWishlist } from '@/hooks/useWishlist';
import { getErrorMessage, imageUrl } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/utils';
import { userService } from '@/services/users';
import { addressesUpdated, userUpdated } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { Address } from '@/types';

export default function Profile() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { data: orders } = useOrders();
  const wishlist = useWishlist();

  const [name, setName] = useState(user?.name ?? '');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Address | undefined>();

  const updateProfile = useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: (updated) => {
      dispatch(userUpdated(updated));
      toast.success('Profile updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const removeAddress = useMutation({
    mutationFn: userService.removeAddress,
    onSuccess: (addresses) => {
      dispatch(addressesUpdated(addresses));
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Address removed');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (!user) return null;

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return toast.error('Name must be at least 2 characters');
    updateProfile.mutate(name.trim());
  };

  const openDialog = (address?: Address) => {
    setEditing(address);
    setDialogOpen(true);
  };

  return (
    <div>
      <PageHeader title="My profile" subtitle="Manage your details and delivery addresses." />

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.4fr]">
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-6 flex items-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-full bg-primary font-heading text-2xl font-extrabold text-primary-foreground">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="font-heading text-lg font-bold">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user.email} disabled />
            </div>
            <Button type="submit" disabled={updateProfile.isPending || name.trim() === user.name}>
              {updateProfile.isPending ? 'Saving...' : 'Save changes'}
            </Button>
          </form>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold">Delivery addresses</h2>
            <Button size="sm" variant="outline" onClick={() => openDialog()}>
              <Plus /> Add address
            </Button>
          </div>
          {user.addresses.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
              No addresses saved yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {user.addresses.map((address) => (
                <div key={address._id} className="rounded-xl border border-border p-4 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{address.fullName}</p>
                    {address.isDefault && <Badge>Default</Badge>}
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ''}
                  </p>
                  <p className="text-muted-foreground">
                    {address.city}, {address.state} {address.pincode}
                  </p>
                  <p className="text-muted-foreground">{address.phone}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openDialog(address)}>
                      <Pencil /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      disabled={removeAddress.isPending}
                      onClick={() => removeAddress.mutate(address._id)}
                    >
                      <Trash2 /> Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold">Recent orders</h2>
            <Link to="/orders" className="text-sm font-semibold text-primary hover:underline">View all</Link>
          </div>
          {!orders || orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">You have not placed any orders yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {orders.slice(0, 3).map((order) => (
                <li key={order._id}>
                  <Link to={`/orders/${order._id}`} className="flex items-center justify-between gap-3 py-3 hover:text-primary">
                    <div>
                      <p className="font-mono text-sm font-semibold">#{order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                    <span className="font-semibold">{formatPrice(order.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold">Saved products</h2>
            <Link to="/wishlist" className="text-sm font-semibold text-primary hover:underline">View all</Link>
          </div>
          {wishlist.products.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing saved yet. Tap the heart on a product.</p>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {wishlist.products.slice(0, 4).map((product) => (
                <Link key={product._id} to={`/products/${product.slug}`} title={product.title}>
                  <img
                    src={imageUrl(product.images[0])}
                    alt={product.title}
                    className="aspect-square rounded-xl bg-muted object-cover transition-transform hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <AddressDialog
        key={editing?._id ?? 'new'}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        address={editing}
      />
    </div>
  );
}
