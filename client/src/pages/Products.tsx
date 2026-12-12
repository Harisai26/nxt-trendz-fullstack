import { SearchX, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/common/Pagination';
import { FilterPanel, type SelectedFilters } from '@/components/product/FilterPanel';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useProductFilters, useProducts } from '@/hooks/useProducts';
import type { ProductQuery } from '@/types';

const toNumber = (value: string | null) => (value && !Number.isNaN(Number(value)) ? Number(value) : undefined);
const toList = (value: string | null) => (value ? value.split(',') : []);

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const filtersQuery = useProductFilters();

  const query = useMemo<ProductQuery>(
    () => ({
      search: params.get('search') || undefined,
      category: params.get('category') || undefined,
      brand: params.get('brand') || undefined,
      minPrice: toNumber(params.get('minPrice')),
      maxPrice: toNumber(params.get('maxPrice')),
      minRating: toNumber(params.get('minRating')),
      featured: params.get('featured') === 'true' ? 'true' : undefined,
      sort: (params.get('sort') as ProductQuery['sort']) || 'popular',
      page: toNumber(params.get('page')) ?? 1,
      limit: 12,
    }),
    [params]
  );

  const { data, isLoading, isFetching, isError } = useProducts(query);

  const selected: SelectedFilters = {
    categories: toList(params.get('category')),
    brands: toList(params.get('brand')),
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    minRating: toNumber(params.get('minRating')) ?? 0,
  };

  const updateParams = (changes: Record<string, string | undefined>, resetPage = true) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (resetPage) next.delete('page');
    setParams(next);
  };

  const toggleListFilter = (key: 'category' | 'brand', value: string) => {
    const current = toList(params.get(key));
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    updateParams({ [key]: next.join(',') || undefined });
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    const search = params.get('search');
    if (search) next.set('search', search);
    setParams(next);
  };

  const panel = (
    <FilterPanel
      filters={filtersQuery.data}
      selected={selected}
      onToggle={toggleListFilter}
      onPrice={(min, max) => updateParams({ minPrice: min || undefined, maxPrice: max || undefined })}
      onRating={(rating) => updateParams({ minRating: rating ? String(rating) : undefined })}
      onClear={clearFilters}
    />
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            {query.search ? `Results for "${query.search}"` : 'All products'}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {data ? `${data.total} product${data.total === 1 ? '' : 's'}` : 'Loading products...'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="lg:hidden" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal /> Filters
          </Button>
          <Select
            aria-label="Sort products"
            value={query.sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="w-48"
          >
            <option value="popular">Most popular</option>
            <option value="rating">Top rated</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="newest">Newest first</option>
          </Select>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-6 overflow-hidden rounded-2xl border border-border bg-card lg:hidden"
          >
            <div className="p-5">{panel}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5">{panel}</div>
        </aside>

        <div>
          {isError ? (
            <EmptyState
              icon={SearchX}
              title="Could not load products"
              description="Check that the API is running on port 5000 and try again."
            />
          ) : data && data.items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No products found"
              description="Try a different keyword or clear some filters."
              actionLabel="Clear filters"
              actionTo="/products"
            />
          ) : (
            <div className={isFetching && !isLoading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
              <ProductGrid
                products={data?.items}
                isLoading={isLoading}
                skeletonCount={12}
                className="lg:grid-cols-3"
              />
              <Pagination
                page={data?.page ?? 1}
                totalPages={data?.totalPages ?? 1}
                onChange={(page) => {
                  updateParams({ page: String(page) }, false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
