import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavouriteWithUndo } from '../favourites/toggleFavouriteWithUndo';
import type { AppDispatch, RootState } from '../../store';
import { applyThemeMode, theme } from '../../theme';
import { debounce } from './debounce';
import RecipeCard from './RecipeCard';
import { loadCategories, loadSearchResults } from './searchSlice';

export default function SmartSearchScreen() {
  const [category, setCategory] = useState('Chicken');
  const [searchText, setSearchText] = useState('');
  const [query, setQuery] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const searchState = useSelector((state: RootState) => state.search);
  const favourites = useSelector((state: RootState) => state.favourites);
  const user = useSelector((state: RootState) => state.auth.user);
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  applyThemeMode(themeMode);
  const styles = makeStyles();
  const debouncedSearch = useMemo(
    () => debounce((value: string) => setQuery(value), 400),
    [],
  );

  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  useEffect(() => {
    const request = dispatch(loadCategories());
    return () => request.abort();
  }, [dispatch]);

  useEffect(() => {
    const request = dispatch(loadSearchResults({ category, query }));
    return () => request.abort();
  }, [category, query, reloadKey, dispatch]);

  const subtitle = query
    ? `${searchState.meals.length} matches for “${query}”`
    : `${searchState.meals.length} ideas for your next meal`;

  function handleSearchChange(value: string) {
    setSearchText(value);
    debouncedSearch(value);
  }

  function clearSearch() {
    setSearchText('');
    debouncedSearch('');
  }

  function retry() {
    setReloadKey((key) => key + 1);
  }

  function openRecipe(id: string) {
    router.push(`/recipe/${id}`);
  }

  function toggleRecipeFavourite(meal: (typeof searchState.meals)[number]) {
    toggleFavouriteWithUndo(dispatch, meal, favourites.some((saved) => saved.idMeal === meal.idMeal));
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={searchState.meals}
        keyExtractor={(meal) => meal.idMeal}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop: insets.top + theme.spacing.md },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={searchState.mealsLoading}
            onRefresh={retry}
            tintColor={theme.colors.primary}
          />
        }
        ListHeaderComponent={
          <>
            <View style={styles.topBar}>
              <View style={styles.brandLockup}>
                <Image
                  source={require('../../../assets/cravely-mark.png')}
                  style={styles.brandLogo}
                  resizeMode="contain"
                />
                <View>
                  <Text style={styles.brand}>cravely</Text>
                  <Text style={styles.eyebrow}>
                    {user ? `WELCOME, ${user.firstName.toUpperCase()}` : 'YOUR DAILY SERVING'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.hero}>
              <Text style={styles.heroLabel}>DISCOVER SOMETHING DELICIOUS</Text>
              <Text style={styles.title}>What sounds good?</Text>
              <Text style={styles.subtitle}>A little inspiration goes a long way.</Text>
            </View>

            <View style={styles.searchBox}>
              <Feather name="search" size={19} color={theme.colors.muted} />
              <TextInput
                accessibilityLabel="Search recipes"
                value={searchText}
                onChangeText={handleSearchChange}
                placeholder="Search recipes by name"
                placeholderTextColor={theme.colors.searchPlaceholder}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {searchText ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  onPress={clearSearch}
                  style={styles.clearButton}
                >
                  <Feather name="x-circle" size={18} color={theme.colors.muted} />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.chipHeader}>
              <Text style={styles.chipTitle}>Browse by category</Text>
              <Text style={styles.chipHint}>FILTER</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {searchState.categories.map((item) => {
                const selected = item === category;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    key={item}
                    onPress={() => setCategory(item)}
                    style={[styles.chip, selected && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.resultRow}>
              <Text style={styles.resultTitle}>
                {query ? 'Search results' : `${category} recipes`}
              </Text>
              <Text style={styles.resultSubtitle}>{subtitle}</Text>
            </View>
            {searchState.mealsError && searchState.meals.length > 0 ? (
              <View style={styles.inlineError}>
                <Text style={styles.inlineErrorText}>{searchState.mealsError}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={retry}
                  style={styles.inlineRetry}
                >
                  <Text style={styles.retryText}>Try again</Text>
                </Pressable>
              </View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          searchState.mealsLoading ? (
            <View style={styles.empty}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.emptyText}>Finding something delicious…</Text>
            </View>
          ) : searchState.mealsError ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Feather name="cloud-off" size={22} color={theme.colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Couldn’t load recipes</Text>
              <Text style={styles.emptyText}>{searchState.mealsError}</Text>
              <Pressable style={styles.retry} onPress={retry}>
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Feather name="search" size={22} color={theme.colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No recipes found</Text>
              <Text style={styles.emptyText}>
                Try another name or choose a different category.
              </Text>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <RecipeCard
            meal={item}
            index={index}
            saved={favourites.some((meal) => meal.idMeal === item.idMeal)}
            onToggle={() => toggleRecipeFavourite(item)}
            onPress={() => openRecipe(item.idMeal)}
          />
        )}
      />
    </View>
  );
}

function makeStyles() { return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  listContent: {
    paddingHorizontal: theme.spacing.page,
    paddingBottom: theme.spacing.lg,
  },
  topBar: {
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.mdWide,
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  brandLogo: {
    width: 36,
    height: 36,
  },
  brand: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.brandSmall,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.tight,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.wide,
    marginTop: theme.spacing.micro,
  },
  hero: {
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.card,
  },
  heroLabel: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.label,
  },
  title: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.heading,
    lineHeight: theme.typography.lineHeight.heading,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.tight,
    marginTop: theme.spacing.smSmall,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.body,
    marginTop: theme.spacing.xsSmall,
  },
  searchBox: {
    minHeight: 50,
    paddingHorizontal: theme.spacing.mdCompact,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.paper,
    borderWidth: 1,
    borderColor: theme.colors.line,
    borderRadius: theme.radius.md,
  },
  searchInput: {
    flex: 1,
    color: theme.colors.ink,
    fontSize: theme.typography.size.body,
    paddingVertical: theme.spacing.sm,
  },
  clearButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  chipTitle: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.bodyLarge,
    fontWeight: theme.typography.weight.heavy,
  },
  chipHint: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.micro,
  },
  chipRow: {
    gap: theme.spacing.smCompact,
    paddingTop: theme.spacing.smPlus,
    paddingBottom: theme.spacing.card,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.mdPlus,
    justifyContent: 'center',
    backgroundColor: theme.colors.paper,
    borderWidth: 1,
    borderColor: theme.colors.line,
    borderRadius: theme.radius.chip,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipText: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.bold,
  },
  chipTextActive: {
    color: theme.colors.paper,
  },
  resultRow: {
    marginBottom: theme.spacing.mdSmall,
  },
  resultTitle: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.section,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.section,
  },
  resultSubtitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.caption,
    marginTop: theme.spacing.xxs,
  },
  inlineError: {
    paddingHorizontal: theme.spacing.mdPlus,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.mdSmall,
    backgroundColor: theme.colors.errorSurface,
    borderRadius: theme.radius.control,
  },
  inlineErrorText: {
    color: theme.colors.danger,
    fontSize: theme.typography.size.small,
    lineHeight: theme.typography.lineHeight.compact,
  },
  inlineRetry: {
    minHeight: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xlWide,
    paddingVertical: theme.spacing.xxlSmall,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.paleOrange,
    borderRadius: theme.radius.lgSmall,
  },
  emptyTitle: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.headingSmall,
    fontWeight: theme.typography.weight.heavy,
    marginTop: theme.spacing.smPlus,
  },
  emptyText: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.small,
    lineHeight: theme.typography.lineHeight.compact,
    textAlign: 'center',
    marginTop: theme.spacing.xs,
  },
  retry: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.mdPlus,
    marginTop: theme.spacing.smTight,
  },
  retryText: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.small,
    fontWeight: theme.typography.weight.heavy,
  },
}); }
