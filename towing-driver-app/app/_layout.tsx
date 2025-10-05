import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { DriverDashboardProvider } from '@/context/DriverDashboardContext';
import { DriverAuthProvider, useDriverAuth } from '@/context/DriverAuthContext';
import { Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

const driverLightTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Palette.accent,
    background: Palette.night,
    card: Palette.panel,
    text: Palette.textPrimary,
    border: Palette.border,
    notification: Palette.accentStrong,
  },
};

const driverDarkTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Palette.accentStrong,
    background: Palette.night,
    card: Palette.panel,
    text: Palette.textPrimary,
    border: Palette.border,
    notification: Palette.accent,
  },
};

function AppShell() {
  const { session } = useDriverAuth();
  // If not logged in, show auth stack instead of tabs
  return (
    <Stack>
      {session ? (
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      ) : (
        <Stack.Screen name="login" options={{ headerShown: false, title: 'Login' }} />
      )}
      <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? driverDarkTheme : driverLightTheme;

  return (
    <ThemeProvider value={theme}>
      <DriverAuthProvider>
        <DriverDashboardProvider>
          <AppShell />
        </DriverDashboardProvider>
      </DriverAuthProvider>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
