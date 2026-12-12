import {
  ArrowRight,
  Banknote,
  Footprints,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Shirt,
  Sofa,
  Tag,
  Truck,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useProductFilters, useProducts } from '@/hooks/useProducts';
import { imageUrl } from '@/lib/api';
import { FREE_DELIVERY_ABOVE } from '@/lib/constants';
import { formatPrice } from '@/lib/utils';

const categoryIcons: Record<string, LucideIcon> = {
  Clothing: Shirt,
  Electronics: Headphones,
  Footwear: Footprints,
  Accessories: Watch,
  'Home and Living': Sofa,
};

const promos = [
  {
    icon: Truck,
    title: `Free delivery over ${formatPrice(FREE_DELIVERY_ABOVE)}`,
    text: 'Fill your cart and ship it on us.',
    to: '/products',
    style: 'bg-primary text-primary-foreground',
  },
  {
    icon: Tag,
    title: 'Everyday deals',
    text: 'Start with the lowest prices first.',
    to: '/products?sort=price_asc',
    style: 'bg-[#1c1f26] text-white dark:bg-card dark:border dark:border-border',
  },
  {
    icon: Banknote,
    title: 'Pay on delivery',
    text: 'Cash on delivery is available on every order.',
    to: '/products?sort=newest',
    style: 'bg-accent text-accent-foreground',
  },
];

const perks = [
  { icon: Truck, title: 'Fast delivery', text: 'Free above ' + formatPrice(FREE_DELIVERY_ABOVE) },
  { icon: RotateCcw, title: 'Easy cancellation', text: 'Cancel before it ships' },
  { icon: ShieldCheck, title: 'Safe checkout', text: 'Prices verified on the server' },
];

function SectionHeading({ title, to }: { title: string; to: string }) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      <Link to={to} className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
        View all <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

export default function Home() {
  const featured = useProducts({ featured: 'true', limit: 8 });
  const trending = useProducts({ sort: 'popular', limit: 4 });
  const filters = useProductFilters();
  const heroProducts = featured.data?.items.slice(0, 3) ?? [];

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-[#1c1f26] px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-indigo-500/20" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Badge className="bg-indigo-500/20 text-indigo-200">New season, new trends</Badge>
            <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Style that keeps up with you.
            </h1>
            <p className="mt-5 max-w-md text-lg text-white/70">
              Clothing, footwear, gadgets and home picks at prices that make sense.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-indigo-500 hover:bg-indigo-400">
                <Link to="/products">
                  Shop now <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10">
                <Link to="/products?sort=rating">Top rated</Link>
              </Button>
            </div>
          </motion.div>

          <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4">
            {featured.isLoading
              ? [0, 1, 2].map((i) => <Skeleton key={i} className="aspect-square bg-white/10" />)
              : heroProducts.map((product, i) => (
                  <motion.div
                    key={product._id}
                    animate={{ y: [0, i % 2 === 0 ? -8 : 8, 0] }}
                    transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
                    className={i === 0 ? 'row-span-2 self-center' : ''}
                  >
                    <Link
                      to={`/products/${product.slug}`}
                      className="block overflow-hidden rounded-2xl border border-white/10 shadow-xl"
                    >
                      <img src={imageUrl(product.images[0])} alt={product.title} className="aspect-square w-full object-cover" />
                    </Link>
                  </motion.div>
                ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {promos.map(({ icon: Icon, title, text, to, style }) => (
          <Link
            key={title}
            to={to}
            className={`group flex items-center gap-4 rounded-2xl p-6 transition-transform hover:-translate-y-1 ${style}`}
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <Icon className="size-6" />
            </span>
            <div>
              <h3 className="font-heading font-bold">{title}</h3>
              <p className="text-sm opacity-80">{text}</p>
            </div>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="mb-6 font-heading text-2xl font-bold tracking-tight sm:text-3xl">Shop by category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {(filters.data?.categories ?? Object.keys(categoryIcons)).map((category) => {
            const Icon = categoryIcons[category] ?? Tag;
            return (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-6 text-center transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md"
              >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-7" strokeWidth={1.6} />
                </span>
                <span className="text-sm font-semibold">{category}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <SectionHeading title="Featured products" to="/products?featured=true" />
        <ProductGrid products={featured.data?.items} isLoading={featured.isLoading} />
      </section>

      <section>
        <SectionHeading title="Trending now" to="/products?sort=popular" />
        <ProductGrid products={trending.data?.items} isLoading={trending.isLoading} skeletonCount={4} />
      </section>

      <section className="grid gap-6 rounded-3xl bg-muted/60 p-8 sm:grid-cols-3">
        {perks.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-xl bg-background text-primary shadow-sm">
              <Icon className="size-6" />
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
