export const queryKeys = {
  sessions: ['sessions'] as const,
  bookings: ['bookings'] as const,
  userBookings: (userId: string | undefined) => ['bookings', userId ?? 'anon'] as const,
};
