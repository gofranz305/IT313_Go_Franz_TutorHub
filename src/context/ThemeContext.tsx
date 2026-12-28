import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  headerBg: string;
  headerText: string;
  primary: string;
  primaryText: string;
  text: string;
  textSecondary: string;
  border: string;
  danger: string;
  dangerBg: string;
  warning: string;
  warningBg: string;
  success: string;
  successBg: string;
  badgeBg: string;
  badgeText: string;
  chipBg: string;
  chipActiveBg: string;
  chipText: string;
  chipActiveText: string;
};

const LIGHT_COLORS: ThemeColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  headerBg: '#0F172A',
  headerText: '#FFFFFF',
  primary: '#0F172A',
  primaryText: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#475569',
  border: '#CBD5E1',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  success: '#15803D',
  successBg: '#DCFCE7',
  badgeBg: '#FEF3C7',
  badgeText: '#92400E',
  chipBg: '#E2E8F0',
  chipActiveBg: '#0F172A',
  chipText: '#334155',
  chipActiveText: '#FFFFFF',
};

const DARK_COLORS: ThemeColors = {
  background: '#090D16',
  surface: '#111827',
  surfaceMuted: '#1E293B',
  headerBg: '#0F172A',
  headerText: '#F8FAFC',
  primary: '#2563EB',
  primaryText: '#FFFFFF',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  border: '#334155',
  danger: '#F87171',
  dangerBg: '#3B1518',
  warning: '#FBBF24',
  warningBg: '#3B2B12',
  success: '#4ADE80',
  successBg: '#123320',
  badgeBg: '#3B2B12',
  badgeText: '#FDE68A',
  chipBg: '#1E293B',
  chipActiveBg: '#2563EB',
  chipText: '#CBD5E1',
  chipActiveText: '#FFFFFF',
};

const THEME_STORAGE_KEY = 'tutorhub:theme:v1';

type ThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>('light');

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (active && (stored === 'light' || stored === 'dark')) {
          setMode(stored);
        }
      })
      .catch(() => {
        // Default to light theme if storage read fails
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      isDark: mode === 'dark',
      colors: mode === 'dark' ? DARK_COLORS : LIGHT_COLORS,
      toggleTheme,
    }),
    [mode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside a ThemeProvider.');
  }
  return context;
}
