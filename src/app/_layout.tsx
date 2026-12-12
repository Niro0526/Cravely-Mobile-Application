import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Provider, useSelector } from 'react-redux';
import { Stack } from 'expo-router';
import { hydrateFavourites } from '../features/favourites/favouritesSlice';
import { restoreThemeMode, type ThemeMode } from '../features/settings/settingsSlice';
import type { MealSummary } from '../features/search/types';
import { store, type RootState } from '../store';
import { applyThemeMode, theme } from '../theme';
import FavouriteUndoToast from '../features/favourites/FavouriteUndoToast';

const FAVOURITES_STORAGE_KEY = 'cravely-favourites';

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  );
}
function RootNavigator() {
  const [restored, setRestored] = useState(false);
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  applyThemeMode(themeMode);
  const screenOptions = { headerShown: false, contentStyle: { backgroundColor: theme.colors.canvas } };
  const rootStyle = { flex: 1, backgroundColor: theme.colors.canvas };
  const loadingStyle = { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: theme.colors.canvas };

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(FAVOURITES_STORAGE_KEY)
      .then(async (value) => {
        if (value) {
          store.dispatch(hydrateFavourites(JSON.parse(value) as MealSummary[]));
        }
        const savedTheme = await AsyncStorage.getItem('cravely-theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
          store.dispatch(restoreThemeMode(savedTheme as ThemeMode));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setRestored(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!restored) return undefined;

    return store.subscribe(() => {
      const favourites = store.getState().favourites;
      const savedTheme = store.getState().settings.themeMode;
      void AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favourites)).catch(
        () => undefined,
      );
      void AsyncStorage.setItem('cravely-theme', savedTheme).catch(() => undefined);
    });
  }, [restored]);

  if (!restored) {
    return (
      <View style={loadingStyle}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={rootStyle}>
      <Stack screenOptions={screenOptions} />
      <FavouriteUndoToast />
    </View>
  );
}
