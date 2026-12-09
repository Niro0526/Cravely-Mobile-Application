import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import RecipeCard from '../search/RecipeCard';
import { toggleFavourite } from './favouritesSlice';
import type { AppDispatch, RootState } from '../../store';
import { theme } from '../../theme';

export default function FavouritesScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const meals = useSelector((state: RootState) => state.favourites);
  return <View style={styles.screen}>
    <FlatList
      data={meals}
      keyExtractor={(meal) => meal.idMeal}
      contentContainerStyle={styles.content}
      ListHeaderComponent={<View style={styles.header}><Text style={styles.eyebrow}>YOUR LITTLE COLLECTION</Text><Text style={styles.title}>Saved recipes</Text><Text style={styles.subtitle}>Keep all the good ideas close.</Text></View>}
      ListEmptyComponent={<View style={styles.empty}><View style={styles.emptyIcon}><Feather name="heart" size={23} color={theme.colors.green} /></View><Text style={styles.emptyTitle}>Nothing saved yet</Text><Text style={styles.emptyText}>Tap the heart on a recipe to keep it here for later.</Text></View>}
      renderItem={({ item, index }) => <RecipeCard meal={item} index={index} saved onToggle={() => dispatch(toggleFavourite(item))} onPress={() => router.push(`/recipe/${item.idMeal}`)} />}
    />
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.canvas }, content: { paddingHorizontal: 19, paddingBottom: 24, flexGrow: 1 },
  header: { paddingTop: 24, paddingBottom: 23 }, eyebrow: { color: theme.colors.green, letterSpacing: 1.5, fontSize: 10, fontWeight: '800' },
  title: { color: theme.colors.ink, fontSize: 30, lineHeight: 36, letterSpacing: -1, fontWeight: '800', marginTop: 8 }, subtitle: { color: theme.colors.muted, fontSize: 13, marginTop: 5 },
  empty: { flex: 1, minHeight: 240, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 }, emptyIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: theme.colors.paleGreen, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { color: theme.colors.ink, fontSize: 16, fontWeight: '800', marginTop: 13 }, emptyText: { color: theme.colors.muted, textAlign: 'center', fontSize: 12, lineHeight: 18, marginTop: 6 },
});
