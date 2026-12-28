import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/queryKeys';
import { markBookingCheckedIn } from '@/services/bookingsApi';

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: number) => markBookingCheckedIn(bookingId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
    },
  });
}
