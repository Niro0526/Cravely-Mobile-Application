import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, FlatList, Image, Pressable, RefreshControl, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';
import { fetchCategories, fetchMeals } from '../../api/meals';
import { theme } from '../../theme';
import { debounce } from './debounce';
import type { MealSummary } from './types';

export default function SmartSearchScreen() {
  const [categories, setCategories] = useState<string[]>(['Chicken', 'Seafood', 'Vegetarian', 'Dessert']);
  const [category, setCategory] = useState('Chicken');
  const [searchText, setSearchText] = useState('');
  const [query, setQuery] = useState('');
  const [meals, setMeals] = useState<MealSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const debouncedSearch = useMemo(() => debounce((value: string) => setQuery(value), 400), []);

  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal).then(setCategories).catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const startRequest = setTimeout(() => {
      setLoading(true);
      setError('');
      fetchMeals(category, query, controller.signal).then((items) => {
        if (active) setMeals(items);
      }).catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Something went wrong.');
      }).finally(() => {
        if (active) setLoading(false);
      });
    }, 0);
    return () => { active = false; controller.abort(); clearTimeout(startRequest); };
  }, [category, query, reloadKey]);

  const signOut = useCallback(async () => {
    await SecureStore.deleteItemAsync('cravely-access-token');
    router.replace('/');
  }, []);

  const subtitle = query ? `${meals.length} matches for “${query}”` : `${meals.length} ideas for your next meal`;
  return <View style={styles.screen}>
    <FlatList
      data={meals}
      keyExtractor={(item) => item.idMeal}
      contentContainerStyle={styles.listContent}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => setReloadKey((key) => key + 1)} tintColor={theme.colors.green} />}
      ListHeaderComponent={<>
        <View style={styles.topBar}>
          <View><Text style={styles.brand}>cravely</Text><Text style={styles.eyebrow}>YOUR DAILY SERVING</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Sign out" hitSlop={8} onPress={() => void signOut()} style={styles.signOut}><Feather name="log-out" size={18} color={theme.colors.green} /></Pressable>
        </View>
        <View style={styles.hero}><Text style={styles.heroLabel}>DISCOVER SOMETHING DELICIOUS</Text><Text style={styles.title}>What sounds good?</Text><Text style={styles.subtitle}>A little inspiration goes a long way.</Text></View>
        <View style={styles.searchBox}><Feather name="search" size={19} color={theme.colors.muted} /><TextInput accessibilityLabel="Search recipes" value={searchText} onChangeText={(value) => { setSearchText(value); debouncedSearch(value); }} placeholder="Search recipes by name" placeholderTextColor="#9AA299" style={styles.searchInput} returnKeyType="search" />{searchText ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => { setSearchText(''); debouncedSearch(''); }}><Feather name="x-circle" size={18} color={theme.colors.muted} /></Pressable> : null}</View>
        <View style={styles.chipHeader}><Text style={styles.chipTitle}>Browse by category</Text><Text style={styles.chipHint}>FILTER</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>{categories.map((item) => <Pressable accessibilityRole="button" accessibilityState={{ selected: item === category }} key={item} onPress={() => setCategory(item)} style={[styles.chip, item === category && styles.chipActive]}><Text style={[styles.chipText, item === category && styles.chipTextActive]}>{item}</Text></Pressable>)}</ScrollView>
        <View style={styles.resultRow}><Text style={styles.resultTitle}>{query ? 'Search results' : `${category} recipes`}</Text><Text style={styles.resultSubtitle}>{subtitle}</Text></View>
      </>}
      ListEmptyComponent={loading ? <View style={styles.empty}><ActivityIndicator size="large" color={theme.colors.green} /><Text style={styles.emptyText}>Finding something delicious…</Text></View> : error ? <View style={styles.empty}><View style={styles.emptyIcon}><Feather name="cloud-off" size={22} color={theme.colors.green} /></View><Text style={styles.emptyTitle}>Couldn’t load recipes</Text><Text style={styles.emptyText}>{error}</Text><Pressable style={styles.retry} onPress={() => setReloadKey((key) => key + 1)}><Text style={styles.retryText}>Try again</Text></Pressable></View> : <View style={styles.empty}><View style={styles.emptyIcon}><Feather name="search" size={22} color={theme.colors.green} /></View><Text style={styles.emptyTitle}>No recipes found</Text><Text style={styles.emptyText}>Try another name or choose a different category.</Text></View>}
      renderItem={({ item, index }) => <RecipeCard meal={item} index={index} />}
    />
  </View>;
}

function RecipeCard({ meal, index }: { meal: MealSummary; index: number }) {
  const color = index % 2 === 0 ? '#E9E6D9' : '#E2E9DB';
  return <View style={[styles.recipeCard, { backgroundColor: color }]}><Image source={{ uri: meal.strMealThumb }} style={styles.recipeImage} accessibilityLabel={meal.strMeal} /><View style={styles.recipeCopy}><Text style={styles.recipeCategory}>{meal.strCategory || 'CRAVELY PICK'}</Text><Text style={styles.recipeName}>{meal.strMeal}</Text>{meal.strArea ? <Text style={styles.recipeArea}>{meal.strArea}</Text> : null}</View></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.canvas }, listContent: { paddingHorizontal: 19, paddingBottom: 28 },
  topBar: { paddingTop: 19, paddingBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, brand: { color: theme.colors.ink, fontSize: 22, fontWeight: '800', letterSpacing: -1 }, eyebrow: { color: theme.colors.green, fontSize: 9, letterSpacing: 1.6, fontWeight: '800', marginTop: 3 }, signOut: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.paleGreen },
  hero: { paddingTop: 10, paddingBottom: 21 }, heroLabel: { color: theme.colors.orange, fontSize: 9, fontWeight: '800', letterSpacing: 1.5 }, title: { color: theme.colors.ink, fontSize: 30, lineHeight: 36, letterSpacing: -1, fontWeight: '800', marginTop: 7 }, subtitle: { color: theme.colors.muted, fontSize: 13, marginTop: 5 },
  searchBox: { minHeight: 50, borderRadius: 14, borderColor: theme.colors.line, borderWidth: 1, backgroundColor: theme.colors.paper, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13 }, searchInput: { flex: 1, color: theme.colors.ink, fontSize: 13, paddingVertical: 10 }, chipHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22 }, chipTitle: { color: theme.colors.ink, fontWeight: '800', fontSize: 14 }, chipHint: { color: theme.colors.muted, fontSize: 9, letterSpacing: 1, fontWeight: '800' }, chipRow: { gap: 8, paddingTop: 11, paddingBottom: 21 }, chip: { minHeight: 42, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: 'white', justifyContent: 'center' }, chipActive: { backgroundColor: theme.colors.green, borderColor: theme.colors.green }, chipText: { color: theme.colors.muted, fontSize: 11, fontWeight: '700' }, chipTextActive: { color: 'white' }, resultRow: { marginBottom: 12 }, resultTitle: { color: theme.colors.ink, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 }, resultSubtitle: { color: theme.colors.muted, fontSize: 11, marginTop: 4 },
  recipeCard: { minHeight: 116, padding: 9, borderRadius: 17, flexDirection: 'row', gap: 13, alignItems: 'center', marginBottom: 11 }, recipeImage: { width: 96, height: 96, borderRadius: 12, backgroundColor: '#DADFD5' }, recipeCopy: { flex: 1, paddingRight: 7 }, recipeCategory: { color: theme.colors.green, fontSize: 9, fontWeight: '800', letterSpacing: 1 }, recipeName: { color: theme.colors.ink, fontSize: 15, lineHeight: 19, fontWeight: '800', marginTop: 5 }, recipeArea: { color: theme.colors.muted, fontSize: 11, marginTop: 5 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 31, paddingVertical: 34 }, emptyIcon: { height: 48, width: 48, borderRadius: 17, backgroundColor: theme.colors.paleGreen, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { color: theme.colors.ink, fontSize: 16, fontWeight: '800', marginTop: 11 }, emptyText: { color: theme.colors.muted, textAlign: 'center', fontSize: 12, lineHeight: 18, marginTop: 6 }, retry: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, marginTop: 9 }, retryText: { color: theme.colors.green, fontWeight: '800', fontSize: 12 },
});
