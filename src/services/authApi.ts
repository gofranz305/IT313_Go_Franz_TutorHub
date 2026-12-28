import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { assertSupabaseConfigured, supabase } from '@/services/supabase';

function mapAuthError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Wrong email or password.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'An account with this email already exists.';
  }
  if (msg.includes('password') && msg.includes('6')) {
    return 'Password must be at least 6 characters.';
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return 'Unable to reach the server. Check your internet connection and try again.';
  }
  if (msg.includes('rate limit') || msg.includes('too many')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return 'Authentication failed. Please check your details and try again.';
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    return null;
  }
  return data.session;
}

export function subscribeToAuthChanges(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  const { data } = supabase.auth.onAuthStateChange(callback);
  return () => {
    data.subscription.unsubscribe();
  };
}

export async function signInWithEmail(email: string, password: string): Promise<Session> {
  assertSupabaseConfigured();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.session) {
    throw new Error(error ? mapAuthError(error.message) : 'Unable to sign in right now.');
  }
  return data.session;
}

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<{ session: Session | null; needsConfirmation: boolean }> {
  assertSupabaseConfigured();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return {
    session: data.session,
    needsConfirmation: !data.session,
  };
}

export async function signOutCurrentUser(): Promise<void> {
  assertSupabaseConfigured();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error('Could not log out. Please try again.');
  }
}
