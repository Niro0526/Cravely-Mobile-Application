import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import FavouriteButton from '../favourites/FavouriteButton';
import type { MealSummary } from './types';
import { theme } from '../../theme';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

type RecipeCardProps = {
  meal: MealSummary;
  index: number;
  saved: boolean;
  onToggle: () => void;
  onPress: () => void;
};

export default function RecipeCard({
  meal,
  index,
  saved,
  onToggle,
  onPress,
}: RecipeCardProps) {
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  void themeMode;
  const styles = makeStyles();
  const cardColor = index % 2 === 0 ? theme.colors.cardWarm : theme.colors.cardApricot;
  const favouriteLabel = saved
    ? `Remove ${meal.strMeal} from favourites`
    : `Save ${meal.strMeal} to favourites`;

  return (
    <View style={[styles.card, { backgroundColor: cardColor }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View details for ${meal.strMeal}`}
        onPress={onPress}
        style={styles.content}
      >
        <Image
          source={{ uri: meal.strMealThumb }}
          style={styles.image}
          accessibilityLabel={meal.strMeal}
        />
        <View style={styles.copy}>
          <Text style={styles.category}>{meal.strCategory || 'CRAVELY PICK'}</Text>
          <Text numberOfLines={2} style={styles.name}>
            {meal.strMeal}
          </Text>
          {meal.strArea ? <Text style={styles.area}>{meal.strArea}</Text> : null}
        </View>
      </Pressable>
      <FavouriteButton
        saved={saved}
        label={favouriteLabel}
        onPress={onToggle}
        style={styles.heart}
      />
    </View>
  );
}

function makeStyles() { return StyleSheet.create({
  card: {
    minHeight: 116,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.mdSmall,
    padding: theme.spacing.smTight,
    marginBottom: theme.spacing.smPlus,
    borderRadius: theme.radius.lgSmall,
  },
  content: {
    flex: 1,
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.mdSmall,
  },
  image: {
    width: 88,
    height: 96,
    backgroundColor: theme.colors.imagePlaceholder,
    borderRadius: theme.radius.sm,
  },
  copy: {
    flex: 1,
    paddingVertical: theme.spacing.xsSmall,
  },
  category: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.micro,
  },
  name: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.bodyLarge,
    lineHeight: theme.typography.lineHeight.compact,
    fontWeight: theme.typography.weight.heavy,
    marginTop: theme.spacing.xsSmall,
  },
  area: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.caption,
    marginTop: theme.spacing.xsSmall,
  },
  heart: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.heartSurface,
    borderRadius: theme.radius.md,
  },
}); }
