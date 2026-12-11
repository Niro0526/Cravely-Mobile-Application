import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../theme';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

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
        name="search"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size }) => (
            <Feather name="compass" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Favourites',
          tabBarIcon: ({ color, size }) => (
            <Feather name="heart" size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
