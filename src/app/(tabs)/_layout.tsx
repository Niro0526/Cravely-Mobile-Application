import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { applyThemeMode, theme } from '../../theme';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  applyThemeMode(themeMode);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          height: 62 + insets.bottom,
          paddingTop: theme.spacing.smSmall,
          paddingBottom: Math.max(insets.bottom, theme.spacing.smSmall),
          borderTopColor: theme.colors.line,
          backgroundColor: theme.colors.paper,
        },
        tabBarLabelStyle: {
          fontSize: theme.typography.size.tiny,
          fontWeight: theme.typography.weight.bold,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Feather name="home" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color, size }) => (
            <Feather name="search" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color, size }) => (
            <Feather name="heart" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'You',
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
