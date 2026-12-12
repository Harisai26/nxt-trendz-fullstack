import { Search } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';

export function SearchBox({ className }: { className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const urlSearch = params.get('search') ?? '';
  const onProductsPage = location.pathname === '/products';

  const [value, setValue] = useState(urlSearch);
  const debounced = useDebounce(value.trim(), 450);
  const lastPushed = useRef(urlSearch);

  useEffect(() => {
    if (urlSearch !== lastPushed.current) {
      lastPushed.current = urlSearch;
      setValue(urlSearch);
    }
  }, [urlSearch]);

  useEffect(() => {
    if (debounced === lastPushed.current) return;
    lastPushed.current = debounced;

    if (onProductsPage) {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (debounced) next.set('search', debounced);
          else next.delete('search');
          next.delete('page');
          return next;
        },
        { replace: true }
      );
    } else if (debounced) {
      navigate(`/products?search=${encodeURIComponent(debounced)}`);
    }
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const term = value.trim();
    lastPushed.current = term;
    navigate(term ? `/products?search=${encodeURIComponent(term)}` : '/products');
  };

  return (
    <form onSubmit={handleSubmit} className={className} role="search">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search sneakers, headphones, shirts..."
          className="h-11 rounded-full bg-muted pl-10"
          aria-label="Search products"
        />
      </div>
    </form>
  );
}
