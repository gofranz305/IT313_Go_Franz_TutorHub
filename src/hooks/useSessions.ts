import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/queryKeys';
import { fetchSessions } from '@/services/sessionsApi';

export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions,
    queryFn: fetchSessions,
    staleTime: 1000 * 60 * 5,
  });
}
