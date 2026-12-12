import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { getErrorMessage, getFieldErrors } from '@/lib/api';
import { userService } from '@/services/users';
import { addressesUpdated } from '@/store/authSlice';
import { useAppDispatch } from '@/store/hooks';
import type { Address, AddressInput } from '@/types';
import { AddressForm } from './AddressForm';

type AddressDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address?: Address;
  onSaved?: (addresses: Address[]) => void;
};

export function AddressDialog({ open, onOpenChange, address, onSaved }: AddressDialogProps) {
  const dispatch = useAppDispatch();
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: (data: AddressInput) =>
      address ? userService.updateAddress(address._id, data) : userService.addAddress(data),
    onSuccess: (addresses) => {
      dispatch(addressesUpdated(addresses));
      toast.success(address ? 'Address updated' : 'Address added');
      onSaved?.(addresses);
      onOpenChange(false);
    },
    onError: (error) => {
      setServerErrors(getFieldErrors(error));
      toast.error(getErrorMessage(error));
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={address ? 'Edit address' : 'Add a new address'}
        description="We will deliver your order to this address."
        className="max-w-xl"
      >
        <AddressForm
          initial={address}
          isSaving={save.isPending}
          serverErrors={serverErrors}
          onSubmit={(data) => save.mutate(data)}
        />
      </DialogContent>
    </Dialog>
  );
}
