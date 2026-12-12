import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleTheme } from '@/store/themeSlice';

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);

  return (
    <Button variant="ghost" size="icon" aria-label="Toggle dark mode" onClick={() => dispatch(toggleTheme())}>
      {mode === 'dark' ? <Sun /> : <Moon />}
    </Button>
  );
}
