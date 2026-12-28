import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { getCurrentSession, subscribeToAuthChanges } from '@/services/authApi';
import { useFilterStore } from '@/store/useFilterStore';
import { useProfileStore } from '@/store/useProfileStore';

type AuthContextValue = {
  session: Session | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [storesHydrated, setStoresHydrated] = useState(
    () =>
      useFilterStore.persist.hasHydrated() && useProfileStore.persist.hasHydrated()
  );

  useEffect(() => {
    if (storesHydrated) {
      return;
    }

    const checkHydration = () => {
      if (
        useFilterStore.persist.hasHydrated() &&
        useProfileStore.persist.hasHydrated()
      ) {
        setStoresHydrated(true);
      }
    };

    const unsubFilter = useFilterStore.persist.onFinishHydration(checkHydration);
    const unsubProfile = useProfileStore.persist.onFinishHydration(checkHydration);
    checkHydration();

    return () => {
      unsubFilter();
      unsubProfile();
    };
  }, [storesHydrated]);

  useEffect(() => {
    let active = true;

    getCurrentSession()
      .then((initialSession) => {
        if (active) {
          setSession(initialSession);
          setAuthReady(true);
        }
      })
      .catch(() => {
        if (active) {
          setSession(null);
          setAuthReady(true);
        }
      });

    const unsubscribe = subscribeToAuthChanges((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
      queryClient.removeQueries({ queryKey: ['bookings'] });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading: !authReady || !storesHydrated,
    }),
    [session, authReady, storesHydrated]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
