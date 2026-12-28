import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { AppTabs } from '@/navigation/AppTabs';
import { AuthStack } from '@/navigation/AuthStack';
import type { AppStackParamList } from '@/navigation/types';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { SplashScreen } from '@/screens/SplashScreen';

const AppStackNavigator = createNativeStackNavigator<AppStackParamList>();

function AppStack() {
  const { colors } = useTheme();

  return (
    <AppStackNavigator.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.headerBg },
        headerTintColor: colors.headerText,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <AppStackNavigator.Screen
        name="MainTabs"
        component={AppTabs}
        options={{ headerShown: false }}
      />
      <AppStackNavigator.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={{ title: 'Session Details' }}
      />
      <AppStackNavigator.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{
          presentation: 'modal',
          title: 'Book Session',
        }}
      />
    </AppStackNavigator.Navigator>
  );
}

export function RootNavigator() {
  const { session, loading } = useAuth();
  const { isDark, colors } = useTheme();

  if (loading) {
    return <SplashScreen />;
  }

  const navigationTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.headerBg,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.headerBg,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      };

  return (
    <NavigationContainer theme={navigationTheme}>
      {session ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
