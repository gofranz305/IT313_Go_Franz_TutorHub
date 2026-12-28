import { assertSupabaseConfigured, supabase } from '@/services/supabase';
import type { Booking } from '@/types/tutoring';

export type CreateBookingInput = {
  sessionId: number;
  studentId: string;
  topic: string;
};

export async function fetchBookings(): Promise<Booking[]> {
  assertSupabaseConfigured();
  // No user_id filter here: Supabase Row Level Security enforces user_id = auth.uid() (F17).
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Could not load your bookings. Check your connection and try again.');
  }

  return (data ?? []) as Booking[];
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  assertSupabaseConfigured();
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: input.sessionId,
      student_id: input.studentId.trim(),
      topic: input.topic.trim(),
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already booked this session.');
    }
    if (error.code === '42501') {
      throw new Error('You do not have permission to create this booking. Please sign in again.');
    }
    throw new Error('Could not complete your booking. Please try again.');
  }

  return data as Booking;
}

export async function deleteBooking(bookingId: number): Promise<void> {
  assertSupabaseConfigured();
  const { error } = await supabase.from('bookings').delete().eq('id', bookingId);

  if (error) {
    throw new Error('Could not cancel your booking. Please try again.');
  }
}

export async function markBookingCheckedIn(bookingId: number): Promise<Booking> {
  assertSupabaseConfigured();
  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId)
    .select('*')
    .single();

  if (error) {
    throw new Error('Could not save your check-in. Please try again.');
  }

  return data as Booking;
}
