import React from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import RecipeCard from '../search/RecipeCard';
import { toggleFavouriteWithUndo } from './toggleFavouriteWithUndo';
import type { AppDispatch, RootState } from '../../store';
import { applyThemeMode, theme } from '../../theme';

export default function FavouritesScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const meals = useSelector((state: RootState) => state.favourites);
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  applyThemeMode(themeMode);
  const styles = makeStyles();

  return (
    <View style={styles.screen}>
      <FlatList
        data={meals}
        keyExtractor={(meal) => meal.idMeal}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + theme.spacing.md }]}
        ListHeaderComponent={<FavouritesHeader />}
        ListEmptyComponent={<EmptyFavourites />}
        renderItem={({ item, index }) => (
          <RecipeCard
            meal={item}
            index={index}
            saved
            onToggle={() => toggleFavouriteWithUndo(dispatch, item, true)}
            onPress={() => router.push(`/recipe/${item.idMeal}`)}
          />
        )}
      />
    </View>
  );
}

function FavouritesHeader() {
  const styles = makeStyles();
  return (
    <View style={styles.header}>
      <Text style={styles.eyebrow}>YOUR LITTLE COLLECTION</Text>
      <Text style={styles.title}>Favourites</Text>
      <Text style={styles.subtitle}>Keep all the good ideas close.</Text>
    </View>
  );
}

function EmptyFavourites() {
  const styles = makeStyles();
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Feather name="heart" size={23} color={theme.colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>Nothing saved yet</Text>
      <Text style={styles.emptyText}>
        Tap the heart on a recipe to keep it here for later.
      </Text>
    </View>
  );
}

function makeStyles() { return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.page,
    paddingBottom: theme.spacing.xlSmall,
  },
  header: {
    paddingBottom: theme.spacing.lgWide,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.tiny,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.label,
  },
  title: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.heading,
    lineHeight: theme.typography.lineHeight.heading,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.tight,
    marginTop: theme.spacing.smCompact,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.body,
    marginTop: theme.spacing.xsSmall,
  },
  empty: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.paleOrange,
    borderRadius: theme.radius.mdLarge,
  },
  emptyTitle: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.headingSmall,
    fontWeight: theme.typography.weight.heavy,
    marginTop: theme.spacing.mdCompact,
  },
  emptyText: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.small,
    lineHeight: theme.typography.lineHeight.compact,
    textAlign: 'center',
    marginTop: theme.spacing.xs,
  },
}); }
