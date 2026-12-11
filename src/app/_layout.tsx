import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Provider } from 'react-redux';
import { Stack } from 'expo-router';
import { hydrateFavourites } from '../features/favourites/favouritesSlice';
import type { MealSummary } from '../features/search/types';
import { store } from '../store';
import { theme } from '../theme';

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

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(FAVOURITES_STORAGE_KEY)
      .then((value) => {
        if (value) {
          store.dispatch(hydrateFavourites(JSON.parse(value) as MealSummary[]));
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
      void AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favourites)).catch(
        () => undefined,
      );
    });
  }, [restored]);

  if (!restored) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return <Stack screenOptions={screenOptions} />;
}

const screenOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: theme.colors.canvas },
};

const styles = {
  loadingScreen: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.colors.canvas,
  },
};
