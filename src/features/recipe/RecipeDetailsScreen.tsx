import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavouriteWithUndo } from '../favourites/toggleFavouriteWithUndo';
import FavouriteButton from '../favourites/FavouriteButton';
import type { AppDispatch, RootState } from '../../store';
import { applyThemeMode, theme } from '../../theme';
import { loadRecipeDetails } from './recipeSlice';

type Ingredient = {
  name: string;
  measure: string;
};

export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const favourites = useSelector((state: RootState) => state.favourites);
  const entry = useSelector((state: RootState) => state.recipe.byId[id]);
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  applyThemeMode(themeMode);
  const styles = makeStyles();
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const request = dispatch(loadRecipeDetails(id));
    return () => request.abort();
  }, [dispatch, id, reloadKey]);

  const meal = entry?.meal ?? null;
  const loading = entry?.loading ?? true;
  const error = entry?.error ?? '';
  const saved = meal
    ? favourites.some((favourite) => favourite.idMeal === meal.idMeal)
    : false;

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

  const instructions = useMemo(() => {
    const text = meal?.strInstructions?.trim();
    if (!text) return [];

    return text
      .split(/\r?\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .flatMap((line) =>
        line.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((step) => step.trim()).filter(Boolean) ?? [line],
      );
  }, [meal]);

  function toggleSave() {
    if (!meal) return;

    toggleFavouriteWithUndo(
      dispatch,
      {
        idMeal: meal.idMeal,
        strMeal: meal.strMeal,
        strMealThumb: meal.strMealThumb,
        strCategory: meal.strCategory,
        strArea: meal.strArea,
      },
      saved,
    );
  }

  function retry() {
    setReloadKey((key) => key + 1);
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.topBar, { height: 58 + insets.top, paddingTop: insets.top }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.iconButton}
        >
          <Feather name="arrow-left" size={20} color={theme.colors.ink} />
        </Pressable>
        <Text style={styles.topLabel}>RECIPE DETAILS</Text>
        <FavouriteButton
          saved={saved}
          label={saved ? 'Remove from favourites' : 'Add to favourites'}
          onPress={toggleSave}
          style={[styles.iconButton, saved && styles.savedButton]}
        />
      </View>

      {loading ? <LoadingState /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={retry} /> : null}
      {!loading && meal ? (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + theme.spacing.xxlLarge },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Image
            source={{ uri: meal.strMealThumb }}
            style={styles.heroImage}
            accessibilityLabel={meal.strMeal}
          />
          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>{meal.strCategory || 'CRAVELY PICK'}</Text>
            <Text style={styles.title}>{meal.strMeal}</Text>
            <View style={styles.metaRow}>
              {meal.strArea ? (
                <View style={styles.metaItem}>
                  <Feather name="map-pin" size={14} color={theme.colors.primary} />
                  <Text style={styles.metaText}>{meal.strArea}</Text>
                </View>
              ) : null}
              {meal.strCategory ? (
                <View style={styles.metaItem}>
                  <Feather name="tag" size={14} color={theme.colors.primary} />
                  <Text style={styles.metaText}>{meal.strCategory}</Text>
                </View>
              ) : null}
            </View>
          </View>

          <IngredientsSection ingredients={ingredients} />
          <InstructionsSection instructions={instructions} />
          <RecipeLinks id={meal.idMeal} title={meal.strMeal} source={meal.strSource} youtube={meal.strYoutube} />
        </ScrollView>
      ) : null}
    </View>
  );
}

function RecipeLinks({ id, title, source, youtube }: { id: string; title: string; source?: string; youtube?: string }) {
  const styles = makeStyles();
  const sourceUrl = normalizeExternalUrl(source) ?? `https://www.themealdb.com/meal.php?c=${encodeURIComponent(id)}`;
  const youtubeUrl = normalizeExternalUrl(youtube) ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} recipe`)}`;
  async function openRecipeLink(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Could not open link', 'Please try opening this recipe link again later.');
    }
  }

  return (
    <View style={styles.linksSection}>
      <Text style={styles.sectionTitle}>More about this recipe</Text>
      <Pressable accessibilityRole="link" onPress={() => void openRecipeLink(sourceUrl)} style={styles.recipeLink}>
        <Feather name="external-link" size={17} color={theme.colors.primary} />
        <Text style={styles.recipeLinkText}>Open recipe source</Text>
        <Feather name="arrow-up-right" size={16} color={theme.colors.primary} />
      </Pressable>
      <Pressable accessibilityRole="link" onPress={() => void openRecipeLink(youtubeUrl)} style={styles.recipeLink}>
        <Feather name="youtube" size={17} color={theme.colors.primary} />
        <Text style={styles.recipeLinkText}>Watch recipe video</Text>
        <Feather name="arrow-up-right" size={16} color={theme.colors.primary} />
      </Pressable>
    </View>
  );
}

function normalizeExternalUrl(value?: string) {
  const candidate = value?.trim();
  if (!candidate) return undefined;
  if (/^https?:\/\//i.test(candidate)) return candidate;
  return /^[\w.-]+\.[a-z]{2,}/i.test(candidate) ? `https://${candidate}` : undefined;
}

function LoadingState() {
  const styles = makeStyles();
  return (
    <View style={styles.state}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={styles.stateText}>Loading recipe…</Text>
    </View>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const styles = makeStyles();
  return (
    <View style={styles.state}>
      <View style={styles.stateIcon}>
        <Feather name="cloud-off" size={22} color={theme.colors.primary} />
      </View>
      <Text style={styles.stateTitle}>Couldn’t load this recipe</Text>
      <Text style={styles.stateText}>{message}</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}

function IngredientsSection({ ingredients }: { ingredients: Ingredient[] }) {
  const styles = makeStyles();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Ingredients</Text>
        <Text style={styles.count}>{ingredients.length} ITEMS</Text>
      </View>
      {ingredients.length ? (
        ingredients.map((ingredient, index) => (
          <View key={`${ingredient.name}-${index}`} style={styles.ingredientRow}>
            <View style={styles.bullet} />
            <Text style={styles.ingredientName}>{ingredient.name}</Text>
            <Text style={styles.measure}>{ingredient.measure}</Text>
          </View>
        ))
      ) : (
        <Text style={styles.fallback}>Ingredient details aren’t available for this recipe.</Text>
      )}
    </View>
  );
}

function InstructionsSection({ instructions }: { instructions: string[] }) {
  const styles = makeStyles();
  return (
    <View style={[styles.section, styles.instructionsSection]}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>How to make it</Text>
        <Feather name="book-open" size={18} color={theme.colors.primary} />
      </View>
      {instructions.length ? (
        instructions.map((step, index) => (
          <View key={`${index}-${step.slice(0, 20)}`} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))
      ) : (
        <Text style={styles.fallback}>Cooking instructions aren’t available for this recipe.</Text>
      )}
    </View>
  );
}

function makeStyles() { return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  topBar: {
    paddingHorizontal: theme.spacing.lgSmall,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.canvas,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.paper,
    borderRadius: theme.radius.button,
  },
  savedButton: {
    backgroundColor: theme.colors.paleOrange,
  },
  topLabel: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.tiny,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.label,
  },
  content: {
    paddingHorizontal: theme.spacing.page,
    paddingTop: theme.spacing.smCompact,
  },
  heroImage: {
    width: '100%',
    height: 254,
    backgroundColor: theme.colors.imagePlaceholder,
    borderRadius: theme.radius.cardLarge,
  },
  titleBlock: {
    paddingTop: theme.spacing.section,
    paddingBottom: theme.spacing.lgSmall,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.tiny,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.label,
  },
  title: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.detailTitle,
    lineHeight: theme.typography.lineHeight.detail,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.detail,
    marginTop: theme.spacing.smSmall,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.mdLarge,
    marginTop: theme.spacing.mdSmall,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  metaText: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.small,
    fontWeight: theme.typography.weight.semibold,
  },
  section: {
    padding: theme.spacing.mdLarge,
    marginTop: theme.spacing.mdSmall,
    backgroundColor: theme.colors.paper,
    borderRadius: theme.radius.card,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.mdSmall,
  },
  sectionTitle: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.section,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.section,
  },
  count: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.micro,
  },
  ingredientRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
  bullet: {
    width: 7,
    height: 7,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.micro,
  },
  ingredientName: {
    flex: 1,
    color: theme.colors.ink,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semibold,
  },
  measure: {
    maxWidth: '42%',
    color: theme.colors.muted,
    fontSize: theme.typography.size.small,
    textAlign: 'right',
  },
  instructionsSection: {
    marginTop: theme.spacing.mdPlus,
  },
  linksSection: {
    padding: theme.spacing.mdLarge,
    marginTop: theme.spacing.mdPlus,
    marginBottom: theme.spacing.xl,
    backgroundColor: theme.colors.paper,
    borderRadius: theme.radius.card,
  },
  recipeLink: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
    marginTop: theme.spacing.sm,
  },
  recipeLinkText: {
    flex: 1,
    color: theme.colors.primary,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semibold,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.smPlus,
    paddingTop: theme.spacing.mdCompact,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
  stepNumber: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.paleOrange,
    borderRadius: theme.radius.xs,
  },
  stepNumberText: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.heavy,
  },
  stepText: {
    flex: 1,
    color: theme.colors.muted,
    fontSize: theme.typography.size.body,
    lineHeight: theme.typography.lineHeight.normal,
  },
  fallback: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.small,
    lineHeight: theme.typography.lineHeight.compact,
    paddingVertical: theme.spacing.xsSmall,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xxlSmall,
  },
  stateIcon: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.paleOrange,
    borderRadius: theme.radius.lgSmall,
  },
  stateTitle: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.titleSmall,
    fontWeight: theme.typography.weight.heavy,
    marginTop: theme.spacing.mdPlus,
  },
  stateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.body,
    lineHeight: theme.typography.lineHeight.body,
    textAlign: 'center',
    marginTop: theme.spacing.smCompact,
  },
  retry: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lgSmall,
    marginTop: theme.spacing.mdSmall,
  },
  retryText: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.heavy,
  },
}); }
