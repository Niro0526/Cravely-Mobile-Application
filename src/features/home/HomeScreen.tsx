import React, { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import RecipeCard from '../search/RecipeCard';
import { toggleFavouriteWithUndo } from '../favourites/toggleFavouriteWithUndo';
import type { AppDispatch, RootState } from '../../store';
import { applyThemeMode, theme } from '../../theme';
import { loadCategories, loadSearchResults } from '../search/searchSlice';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const { meals, mealsLoading, mealsError, categories } = useSelector((state: RootState) => state.search);
  const favourites = useSelector((state: RootState) => state.favourites);
  const user = useSelector((state: RootState) => state.auth.user);
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  applyThemeMode(themeMode);
  const styles = makeStyles();
  const [category, setCategory] = useState('All');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const request = dispatch(loadCategories());
    return () => request.abort();
  }, [dispatch]);

  useEffect(() => {
    const request = dispatch(loadSearchResults({ category, query: '' }));
    return () => request.abort();
  }, [category, dispatch, reload]);

  return (
    <FlatList
      style={styles.screen}
      data={meals}
      keyExtractor={(meal) => meal.idMeal}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + theme.spacing.md, paddingBottom: insets.bottom + theme.spacing.xl }]}
      refreshControl={<RefreshControl refreshing={mealsLoading} onRefresh={() => setReload((value) => value + 1)} tintColor={theme.colors.primary} />}
      ListHeaderComponent={
        <>
          <View style={styles.brandRow}>
            <Image source={require('../../../assets/cravely-mark.png')} style={styles.logo} resizeMode="contain" />
            <View><Text style={styles.brand}>cravely</Text><Text style={styles.greeting}>Hi {user?.firstName || 'there'}</Text></View>
          </View>
          <Text style={styles.eyebrow}>A LITTLE INSPIRATION, EVERY DAY</Text>
          <Text style={styles.title}>Find your next favourite.</Text>
          <Text style={styles.subtitle}>Fresh ideas for your next meal.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.navigate('/(tabs)/search')} style={styles.searchLink}>
            <Feather name="search" size={18} color={theme.colors.muted} />
            <Text style={styles.searchLinkText}>Search recipes</Text>
            <Feather name="arrow-up-right" size={17} color={theme.colors.primary} />
          </Pressable>
          <View style={styles.filterHeader}><Text style={styles.sectionTitle}>Browse by category</Text><Text style={styles.sectionHint}>FILTER</Text></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            {categories.map((item) => {
              const selected = item === category;
              return (
                <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setCategory(item)} style={[styles.categoryChip, selected && styles.categoryChipActive]}>
                  <Text style={[styles.categoryChipText, selected && styles.categoryChipTextActive]}>{item}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{category === 'All' ? 'All recipes' : `${category} recipes`}</Text><Text style={styles.sectionHint}>{meals.length} recipes</Text></View>
        </>
      }
      ListEmptyComponent={
        mealsLoading ? <View style={styles.state}><ActivityIndicator size="large" color={theme.colors.primary} /><Text style={styles.stateText}>Finding recipes…</Text></View>
          : <View style={styles.state}><Feather name="cloud-off" size={24} color={theme.colors.primary} /><Text style={styles.stateText}>{mealsError || 'No recipes found.'}</Text><Pressable accessibilityRole="button" onPress={() => setReload((value) => value + 1)} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View>
      }
      renderItem={({ item, index }) => (
        <RecipeCard
          meal={item}
          index={index}
          saved={favourites.some((saved) => saved.idMeal === item.idMeal)}
          onToggle={() => toggleFavouriteWithUndo(dispatch, item, favourites.some((saved) => saved.idMeal === item.idMeal))}
          onPress={() => router.push(`/recipe/${item.idMeal}`)}
        />
      )}
    />
  );
}

function makeStyles() { return StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.canvas },
  content: { flexGrow: 1, paddingHorizontal: theme.spacing.page },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.xl },
  logo: { width: 42, height: 42 },
  brand: { color: theme.colors.primary, fontSize: theme.typography.size.brand, fontWeight: theme.typography.weight.heavy },
  greeting: { color: theme.colors.muted, fontSize: theme.typography.size.small, marginTop: 2 },
  eyebrow: { color: theme.colors.primary, fontSize: theme.typography.size.tiny, fontWeight: theme.typography.weight.heavy, letterSpacing: theme.typography.tracking.label },
  title: { color: theme.colors.ink, fontSize: theme.typography.size.display, lineHeight: theme.typography.lineHeight.display, fontWeight: theme.typography.weight.heavy, letterSpacing: theme.typography.tracking.display, marginTop: theme.spacing.sm, maxWidth: 330 },
  subtitle: { color: theme.colors.muted, fontSize: theme.typography.size.bodyLarge, marginTop: theme.spacing.xs },
  searchLink: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md, marginTop: theme.spacing.lg, backgroundColor: theme.colors.paper, borderColor: theme.colors.line, borderWidth: 1, borderRadius: theme.radius.mdLarge },
  searchLinkText: { flex: 1, color: theme.colors.muted, fontSize: theme.typography.size.bodyLarge },
  filterHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: theme.spacing.xl, },
  categoryRow: { gap: theme.spacing.smCompact, paddingVertical: theme.spacing.mdSmall },
  categoryChip: { minHeight: 44, paddingHorizontal: theme.spacing.mdPlus, justifyContent: 'center', backgroundColor: theme.colors.paper, borderWidth: 1, borderColor: theme.colors.line, borderRadius: theme.radius.chip },
  categoryChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  categoryChipText: { color: theme.colors.muted, fontSize: theme.typography.size.caption, fontWeight: theme.typography.weight.bold },
  categoryChipTextActive: { color: theme.colors.paper },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: theme.spacing.xl, marginBottom: theme.spacing.md },
  sectionTitle: { color: theme.colors.ink, fontSize: theme.typography.size.headingSmall, fontWeight: theme.typography.weight.heavy },
  sectionHint: { color: theme.colors.muted, fontSize: theme.typography.size.small },
  state: { minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.xl },
  stateText: { color: theme.colors.muted, fontSize: theme.typography.size.body, textAlign: 'center' },
  retry: { minHeight: 44, justifyContent: 'center', paddingHorizontal: theme.spacing.md },
  retryText: { color: theme.colors.primary, fontWeight: theme.typography.weight.bold },
}); }
