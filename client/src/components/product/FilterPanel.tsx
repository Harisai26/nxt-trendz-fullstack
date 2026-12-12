import { Star } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ProductFilters } from '@/types';

export type SelectedFilters = {
  categories: string[];
  brands: string[];
  minPrice: string;
  maxPrice: string;
  minRating: number;
};

type FilterPanelProps = {
  filters?: ProductFilters;
  selected: SelectedFilters;
  onToggle: (key: 'category' | 'brand', value: string) => void;
  onPrice: (min: string, max: string) => void;
  onRating: (rating: number) => void;
  onClear: () => void;
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border py-5 first:pt-0 last:border-0">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function CheckList({ items, selected, onToggle }: { items: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <label key={item} className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={selected.includes(item)}
            onChange={() => onToggle(item)}
          />
          {item}
        </label>
      ))}
    </div>
  );
}

function PriceRange({ min, max, onApply }: { min: string; max: string; onApply: (min: string, max: string) => void }) {
  const [low, setLow] = useState(min);
  const [high, setHigh] = useState(max);

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(low, high);
      }}
    >
      <Input type="number" min={0} placeholder="Min" value={low} onChange={(e) => setLow(e.target.value)} />
      <span className="text-muted-foreground">-</span>
      <Input type="number" min={0} placeholder="Max" value={high} onChange={(e) => setHigh(e.target.value)} />
      <Button type="submit" size="sm" variant="secondary">
        Go
      </Button>
    </form>
  );
}

export function FilterPanel({ filters, selected, onToggle, onPrice, onRating, onClear }: FilterPanelProps) {
  const hasFilters =
    selected.categories.length > 0 ||
    selected.brands.length > 0 ||
    selected.minPrice !== '' ||
    selected.maxPrice !== '' ||
    selected.minRating > 0;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold">Filters</h2>
        {hasFilters && (
          <button onClick={onClear} className="cursor-pointer text-sm font-medium text-primary hover:underline">
            Clear all
          </button>
        )}
      </div>

      <Section title="Category">
        <CheckList
          items={filters?.categories ?? []}
          selected={selected.categories}
          onToggle={(v) => onToggle('category', v)}
        />
      </Section>

      <Section title="Brand">
        <CheckList items={filters?.brands ?? []} selected={selected.brands} onToggle={(v) => onToggle('brand', v)} />
      </Section>

      <Section title="Price (INR)">
        <PriceRange
          key={`${selected.minPrice}-${selected.maxPrice}`}
          min={selected.minPrice}
          max={selected.maxPrice}
          onApply={onPrice}
        />
      </Section>

      <Section title="Rating">
        <div className="space-y-2">
          {[4, 3, 2].map((rating) => (
            <button
              key={rating}
              onClick={() => onRating(selected.minRating === rating ? 0 : rating)}
              className={cn(
                'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted',
                selected.minRating === rating && 'bg-accent text-accent-foreground'
              )}
            >
              <span className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={cn('size-3.5', s <= rating ? 'fill-amber-400 text-amber-400' : 'text-border')}
                  />
                ))}
              </span>
              & up
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}
