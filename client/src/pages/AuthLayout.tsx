import { ShieldCheck, Truck, Heart } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

const perks = [
  { icon: Truck, text: 'Free delivery on orders over Rs. 999' },
  { icon: Heart, text: 'Save favourites to your wishlist' },
  { icon: ShieldCheck, text: 'Secure sign-in with HTTP-only cookies' },
];

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#1c1f26] p-12 text-white lg:flex">
        <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-indigo-500/20" />
        <Link to="/" className="relative flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-500 font-heading text-xl font-extrabold">
            N
          </span>
          <span className="font-heading text-2xl font-extrabold">Nxt Trendz</span>
        </Link>
        <div className="relative">
          <h2 className="font-heading text-4xl font-extrabold leading-tight">
            Fresh styles,
            <br />
            fair prices.
          </h2>
          <ul className="mt-8 space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/80">
                <span className="flex size-9 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/50">Portfolio demo with fictional products.</p>
      </div>

      <div className="relative flex items-center justify-center p-6">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-heading text-lg font-extrabold text-primary-foreground">
              N
            </span>
            <span className="font-heading text-xl font-extrabold">Nxt Trendz</span>
          </Link>
          <h1 className="font-heading text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
