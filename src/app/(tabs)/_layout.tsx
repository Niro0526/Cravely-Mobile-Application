import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function TabLayout() {
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: '#315D42',
    tabBarInactiveTintColor: '#9BA39A',
    tabBarStyle: { height: 66, paddingTop: 7, paddingBottom: 7, borderTopColor: '#E7E8DF', backgroundColor: '#FFFFFF' },
    tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
  }}>
    <Tabs.Screen name="search" options={{ title: 'Discover', tabBarIcon: ({ color, size }) => <Feather name="compass" size={size} color={String(color)} /> }} />
    <Tabs.Screen name="favourites" options={{ title: 'Saved', tabBarIcon: ({ color, size }) => <Feather name="heart" size={size} color={String(color)} /> }} />
  </Tabs>;
}
