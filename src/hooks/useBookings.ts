import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { queryKeys } from '@/hooks/queryKeys';
import { fetchBookings } from '@/services/bookingsApi';

export function useBookings() {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: queryKeys.userBookings(userId),
    queryFn: fetchBookings,
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 2,
  });
}
