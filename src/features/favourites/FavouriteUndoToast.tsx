import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { theme } from '../../theme';
import { clearFavouriteToast } from './favouriteToastSlice';
import { setFavouriteState } from './favouritesSlice';

export default function FavouriteUndoToast() {
  const dispatch = useDispatch<AppDispatch>();
  const toast = useSelector((state: RootState) => state.favouriteToast);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => dispatch(clearFavouriteToast()), 4000);
    return () => clearTimeout(timeout);
  }, [dispatch, toast]);

  if (!toast) return null;
  return (
    <View accessibilityLiveRegion="polite" style={styles.position}>
      <View style={styles.toast}>
        <Text numberOfLines={2} style={styles.message}>{toast.message}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Undo saved recipe change"
          onPress={() => {
            dispatch(setFavouriteState({ meal: toast.meal, saved: toast.undoToSaved }));
            dispatch(clearFavouriteToast());
          }}
          style={styles.undoButton}
        >
          <Text style={styles.undoText}>UNDO</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  position: { position: 'absolute', left: 16, right: 16, bottom: 84, zIndex: 50, elevation: 12 },
  toast: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, borderRadius: 15, backgroundColor: theme.colors.overlay },
  message: { flex: 1, color: '#FFFFFF', fontSize: theme.typography.size.small, fontWeight: theme.typography.weight.semibold },
  undoButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  undoText: { color: '#FFD9C2', fontSize: theme.typography.size.tiny, fontWeight: theme.typography.weight.heavy, letterSpacing: 0.8 },
});
