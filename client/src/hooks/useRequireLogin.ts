import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAppSelector } from '@/store/hooks';

export function useRequireLogin() {
  const user = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (user) return true;
    toast.info('Please log in to continue');
    navigate('/login', { state: { from: location.pathname + location.search } });
    return false;
  }, [user, navigate, location]);
}
