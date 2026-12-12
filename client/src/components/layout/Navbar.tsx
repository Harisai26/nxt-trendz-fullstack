import { useQueryClient } from '@tanstack/react-query';
import { Heart, LogOut, Menu, Package, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { cn } from '@/lib/utils';
import { logoutUser } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { SearchBox } from './SearchBox';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Shop' },
];

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
      {count > 9 ? '9+' : count}
    </span>
  );
}

export function Navbar() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { itemCount } = useCart();
  const wishlist = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    queryClient.clear();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </Button>

        <Link to="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-heading text-lg font-extrabold text-primary-foreground">
            N
          </span>
          <span className="hidden font-heading text-xl font-extrabold tracking-tight sm:block">Nxt Trendz</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground',
                  isActive && 'text-foreground'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <SearchBox className="mx-auto hidden w-full max-w-md md:block" />

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <ThemeToggle />
          <Button variant="ghost" size="icon" asChild className="relative" aria-label="Wishlist">
            <Link to="/wishlist">
              <Heart />
              <CountBadge count={wishlist.products.length} />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild className="relative" aria-label="Cart">
            <Link to="/cart">
              <ShoppingBag />
              <CountBadge count={itemCount} />
            </Link>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Account">
                  <UserIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate('/profile')}>
                  <UserIcon /> My profile
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/orders')}>
                  <Package /> My orders
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/wishlist')}>
                  <Heart /> Wishlist
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={handleLogout}>
                  <LogOut /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" className="ml-1">
              <Link to="/login">Log in</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <SearchBox />
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <div className="flex flex-col p-2">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium hover:bg-muted"
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
