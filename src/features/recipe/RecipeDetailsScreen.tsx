import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMealDetails, type MealDetails } from '../../api/meals';
import { toggleFavourite } from '../favourites/favouritesSlice';
import type { AppDispatch, RootState } from '../../store';
import { theme } from '../../theme';

type Ingredient = { name: string; measure: string };
type DetailResult = { id: string; reloadKey: number; meal: MealDetails | null; error: string };

export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const favourites = useSelector((state: RootState) => state.favourites);
  const [result, setResult] = useState<DetailResult | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMealDetails(id, controller.signal).then((meal) => {
      if (!controller.signal.aborted) setResult({ id, reloadKey, meal, error: '' });
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setResult({ id, reloadKey, meal: null, error: reason instanceof Error ? reason.message : 'Could not load this recipe.' });
    });
    return () => controller.abort();
  }, [id, reloadKey]);

  const currentResult = result?.id === id && result.reloadKey === reloadKey ? result : null;
  const meal = currentResult?.meal ?? null;
  const loading = currentResult === null;
  const error = currentResult?.error ?? '';

  const ingredients = useMemo<Ingredient[]>(() => {
    if (!meal) return [];
    return Array.from({ length: 20 }, (_, index) => {
      const slot = index + 1;
      return {
        name: meal[`strIngredient${slot}`]?.trim() ?? '',
        measure: meal[`strMeasure${slot}`]?.trim() ?? '',
      };
    }).filter((ingredient) => ingredient.name.length > 0);
  }, [meal]);

  const saved = meal ? favourites.some((item) => item.idMeal === meal.idMeal) : false;
  const instructions = useMemo(() => {
    const text = meal?.strInstructions?.trim();
    if (!text) return [];
    return text.split(/\r?\n+/).map((line) => line.trim()).filter(Boolean)
      .flatMap((line) => line.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((step) => step.trim()).filter(Boolean) ?? [line]);
  }, [meal]);

  const toggleSave = () => {
    if (!meal) return;
    dispatch(toggleFavourite({
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strMealThumb: meal.strMealThumb,
      strCategory: meal.strCategory,
      strArea: meal.strArea,
    }));
  };

  return <View style={styles.screen}>
    <View style={styles.topBar}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.iconButton}>
        <Feather name="arrow-left" size={20} color={theme.colors.ink} />
      </Pressable>
      <Text style={styles.topLabel}>RECIPE DETAILS</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove from favourites' : 'Add to favourites'} accessibilityState={{ selected: saved }} disabled={!meal} onPress={toggleSave} style={[styles.iconButton, saved && styles.savedButton]}>
        <Feather name="heart" size={19} color={saved ? theme.colors.orange : theme.colors.green} fill={saved ? theme.colors.orange : 'transparent'} />
      </Pressable>
    </View>

    {loading ? <View style={styles.state}><ActivityIndicator size="large" color={theme.colors.green} /><Text style={styles.stateText}>Loading recipe…</Text></View> : null}
    {!loading && error ? <View style={styles.state}>
      <View style={styles.stateIcon}><Feather name="cloud-off" size={22} color={theme.colors.green} /></View>
      <Text style={styles.stateTitle}>Couldn’t load this recipe</Text>
      <Text style={styles.stateText}>{error}</Text>
      <Pressable accessibilityRole="button" onPress={() => setReloadKey((key) => key + 1)} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable>
    </View> : null}
    {!loading && meal ? <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Image source={{ uri: meal.strMealThumb }} style={styles.heroImage} accessibilityLabel={meal.strMeal} />
      <View style={styles.titleBlock}>
        <Text style={styles.eyebrow}>{meal.strCategory || 'CRAVELY PICK'}</Text>
        <Text style={styles.title}>{meal.strMeal}</Text>
        <View style={styles.metaRow}>
          {meal.strArea ? <View style={styles.metaItem}><Feather name="map-pin" size={14} color={theme.colors.green} /><Text style={styles.metaText}>{meal.strArea}</Text></View> : null}
          {meal.strCategory ? <View style={styles.metaItem}><Feather name="tag" size={14} color={theme.colors.green} /><Text style={styles.metaText}>{meal.strCategory}</Text></View> : null}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Ingredients</Text><Text style={styles.count}>{ingredients.length} ITEMS</Text></View>
        {ingredients.length ? ingredients.map((ingredient, index) => <View key={`${ingredient.name}-${index}`} style={styles.ingredientRow}>
          <View style={styles.bullet} /><Text style={styles.ingredientName}>{ingredient.name}</Text><Text style={styles.measure}>{ingredient.measure}</Text>
        </View>) : <Text style={styles.fallback}>Ingredient details aren’t available for this recipe.</Text>}
      </View>

      <View style={[styles.section, styles.instructionsSection]}>
        <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>How to make it</Text><Feather name="book-open" size={18} color={theme.colors.green} /></View>
        {instructions.length ? instructions.map((step, index) => <View key={`${index}-${step.slice(0, 20)}`} style={styles.stepRow}>
          <View style={styles.stepNumber}><Text style={styles.stepNumberText}>{index + 1}</Text></View><Text style={styles.stepText}>{step}</Text>
        </View>) : <Text style={styles.fallback}>Cooking instructions aren’t available for this recipe.</Text>}
      </View>
    </ScrollView> : null}
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.canvas },
  topBar: { height: 58, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.colors.canvas },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: theme.colors.paper },
  savedButton: { backgroundColor: theme.colors.paleGreen },
  topLabel: { color: theme.colors.green, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  content: { paddingHorizontal: 19, paddingTop: 8, paddingBottom: 36 },
  heroImage: { width: '100%', height: 254, borderRadius: 23, backgroundColor: '#DADFD5' },
  titleBlock: { paddingTop: 20, paddingBottom: 18 },
  eyebrow: { color: theme.colors.orange, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  title: { color: theme.colors.ink, fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.8, marginTop: 7 },
  metaRow: { flexDirection: 'row', gap: 17, flexWrap: 'wrap', marginTop: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: theme.colors.muted, fontSize: 12, fontWeight: '600' },
  section: { padding: 17, borderRadius: 19, backgroundColor: theme.colors.paper, marginTop: 12 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { color: theme.colors.ink, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  count: { color: theme.colors.muted, fontSize: 9, letterSpacing: 1, fontWeight: '800' },
  ingredientRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: theme.colors.line, gap: 10 },
  bullet: { width: 7, height: 7, borderRadius: 4, backgroundColor: theme.colors.orange },
  ingredientName: { flex: 1, color: theme.colors.ink, fontSize: 13, fontWeight: '600' },
  measure: { color: theme.colors.muted, fontSize: 12, textAlign: 'right', maxWidth: '42%' },
  instructionsSection: { marginTop: 14 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, paddingTop: 13, borderTopWidth: 1, borderTopColor: theme.colors.line },
  stepNumber: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.paleGreen },
  stepNumberText: { color: theme.colors.green, fontSize: 11, fontWeight: '800' },
  stepText: { flex: 1, color: theme.colors.muted, fontSize: 13, lineHeight: 20 },
  fallback: { color: theme.colors.muted, fontSize: 12, lineHeight: 18, paddingVertical: 5 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 34 },
  stateIcon: { height: 50, width: 50, borderRadius: 17, backgroundColor: theme.colors.paleGreen, alignItems: 'center', justifyContent: 'center' },
  stateTitle: { color: theme.colors.ink, fontSize: 17, fontWeight: '800', marginTop: 14 },
  stateText: { color: theme.colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 19, marginTop: 8 },
  retry: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, marginTop: 12 },
  retryText: { color: theme.colors.green, fontSize: 13, fontWeight: '800' },
});
