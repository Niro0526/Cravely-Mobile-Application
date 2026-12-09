import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { theme } from '../../theme';
import type { MealSummary } from './types';

type Props = { meal: MealSummary; index: number; saved: boolean; onToggle: () => void; onPress: () => void };

export default function RecipeCard({ meal, index, saved, onToggle, onPress }: Props) {
  const cardColor = index % 2 === 0 ? '#E9E6D9' : '#E2E9DB';
  const label = saved ? `Remove ${meal.strMeal} from favourites` : `Save ${meal.strMeal} to favourites`;
  return <View style={[styles.card, { backgroundColor: cardColor }]}>
    <Pressable accessibilityRole="button" accessibilityLabel={`View details for ${meal.strMeal}`} onPress={onPress} style={styles.content}>
      <Image source={{ uri: meal.strMealThumb }} style={styles.image} accessibilityLabel={meal.strMeal} />
      <View style={styles.copy}>
        <Text style={styles.category}>{meal.strCategory || 'CRAVELY PICK'}</Text>
        <Text numberOfLines={2} style={styles.name}>{meal.strMeal}</Text>
        {meal.strArea ? <Text style={styles.area}>{meal.strArea}</Text> : null}
      </View>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: saved }} onPress={onToggle} style={styles.heart}>
      <Feather name="heart" size={19} color={saved ? theme.colors.orange : theme.colors.green} fill={saved ? theme.colors.orange : 'transparent'} />
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  card: { minHeight: 116, padding: 9, borderRadius: 17, flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 11 },
  content: { flex: 1, minHeight: 96, flexDirection: 'row', gap: 12, alignItems: 'center' },
  image: { width: 88, height: 96, borderRadius: 12, backgroundColor: '#DADFD5' },
  copy: { flex: 1, paddingVertical: 5 },
  category: { color: theme.colors.green, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  name: { color: theme.colors.ink, fontSize: 14, lineHeight: 18, fontWeight: '800', marginTop: 5 },
  area: { color: theme.colors.muted, fontSize: 11, marginTop: 5 },
  heart: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.78)' },
});
