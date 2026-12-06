import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Provider } from 'react-redux';
import { Stack } from 'expo-router';
import { store } from '../store';
import { hydrateFavourites } from '../features/favourites/favouritesSlice';
import type { MealSummary } from '../features/search/types';
import { theme } from '../theme';

const STORAGE_KEY = 'cravely-favourites';

export default function RootLayout() {
  return <Provider store={store}><RootNavigator /></Provider>;
}

function RootNavigator() {
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (value) store.dispatch(hydrateFavourites(JSON.parse(value) as MealSummary[]));
    }).catch(() => undefined).finally(() => {
      if (mounted) setRestored(true);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!restored) return undefined;
    return store.subscribe(() => {
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState().favourites)).catch(() => undefined);
    });
  }, [restored]);

  if (!restored) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.canvas }}><ActivityIndicator color={theme.colors.green} /></View>;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.canvas } }} />;
}
