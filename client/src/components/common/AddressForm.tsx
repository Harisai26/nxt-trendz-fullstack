import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addressSchema, validate } from '@/lib/validation';
import type { Address, AddressInput } from '@/types';

type AddressFormProps = {
  initial?: Address;
  isSaving: boolean;
  serverErrors?: Record<string, string>;
  onSubmit: (data: AddressInput) => void;
};

type Field = 'fullName' | 'phone' | 'line1' | 'line2' | 'city' | 'state' | 'pincode';

const fields: { name: Field; label: string; placeholder: string; full?: boolean }[] = [
  { name: 'fullName', label: 'Full name', placeholder: 'Hari Sai', full: true },
  { name: 'phone', label: 'Mobile number', placeholder: '9876543210' },
  { name: 'pincode', label: 'Pincode', placeholder: '500001' },
  { name: 'line1', label: 'Address line 1', placeholder: 'House no, street', full: true },
  { name: 'line2', label: 'Address line 2 (optional)', placeholder: 'Landmark, area', full: true },
  { name: 'city', label: 'City', placeholder: 'Hyderabad' },
  { name: 'state', label: 'State', placeholder: 'Telangana' },
];

export function AddressForm({ initial, isSaving, serverErrors = {}, onSubmit }: AddressFormProps) {
  const [values, setValues] = useState({
    fullName: initial?.fullName ?? '',
    phone: initial?.phone ?? '',
    line1: initial?.line1 ?? '',
    line2: initial?.line2 ?? '',
    city: initial?.city ?? '',
    state: initial?.state ?? '',
    pincode: initial?.pincode ?? '',
    isDefault: initial?.isDefault ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const shownErrors = { ...serverErrors, ...errors };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validate(addressSchema, values);
    setErrors(result.errors);
    if (result.data) onSubmit(result.data);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {fields.map((field) => (
        <div key={field.name} className={field.full ? 'space-y-1.5 sm:col-span-2' : 'space-y-1.5'}>
          <Label htmlFor={field.name}>{field.label}</Label>
          <Input
            id={field.name}
            value={values[field.name]}
            placeholder={field.placeholder}
            aria-invalid={!!shownErrors[field.name]}
            onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
          />
          {shownErrors[field.name] && <p className="text-xs text-destructive">{shownErrors[field.name]}</p>}
        </div>
      ))}
      <label className="flex cursor-pointer items-center gap-2 text-sm sm:col-span-2">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={values.isDefault}
          onChange={(e) => setValues({ ...values, isDefault: e.target.checked })}
        />
        Make this my default address
      </label>
      <Button type="submit" disabled={isSaving} className="sm:col-span-2">
        {isSaving ? 'Saving...' : initial ? 'Save changes' : 'Add address'}
      </Button>
    </form>
  );
}
