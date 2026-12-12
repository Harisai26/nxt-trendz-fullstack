import { Minus, Plus } from 'lucide-react';

type QuantityStepperProps = {
  value: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
};

export function QuantityStepper({ value, max, onChange, disabled }: QuantityStepperProps) {
  const limit = Math.min(max, 10);
  const buttonClass =
    'flex size-9 cursor-pointer items-center justify-center rounded-md hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className="inline-flex items-center rounded-lg border border-border p-0.5">
      <button
        type="button"
        aria-label="Decrease quantity"
        className={buttonClass}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-4" />
      </button>
      <span className="w-9 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={buttonClass}
        disabled={disabled || value >= limit}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
