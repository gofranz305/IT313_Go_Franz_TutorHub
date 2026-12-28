import { assertSupabaseConfigured, supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function fetchSessions(): Promise<TutorSession[]> {
  assertSupabaseConfigured();
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error('Could not load tutoring sessions. Check your connection and try again.');
  }

  return (data ?? []) as TutorSession[];
}
