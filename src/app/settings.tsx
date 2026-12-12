import React from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setThemeMode } from '../features/settings/settingsSlice';
import type { AppDispatch, RootState } from '../store';
import { theme } from '../theme';

export default function SettingsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const mode = useSelector((state: RootState) => state.settings.themeMode);
  const styles = makeStyles();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.back}>
        <Feather name="arrow-left" size={22} color={theme.colors.primary} />
        <Text style={styles.backText}>Settings</Text>
      </Pressable>
      <Text style={styles.eyebrow}>MAKE CRAVELY YOURS</Text>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.card}>
        <View style={styles.copy}>
          <View style={styles.heading}><Feather name={mode === 'light' ? 'sun' : 'moon'} size={20} color={theme.colors.primary} /><Text style={styles.cardTitle}>Light mode</Text></View>
          <Text style={styles.description}>Choose the warm light look or switch to dark mode. Your choice is saved on this device.</Text>
        </View>
        <Switch
          accessibilityLabel="Light mode"
          value={mode === 'light'}
          onValueChange={(isLight) => { dispatch(setThemeMode(isLight ? 'light' : 'dark')); }}
          trackColor={{ false: theme.colors.line, true: theme.colors.paleOrange }}
          thumbColor={mode === 'light' ? theme.colors.primary : theme.colors.muted}
        />
      </View>
    </ScrollView>
  );
}

function makeStyles() {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.colors.canvas },
    content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 },
    back: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 },
    backText: { color: theme.colors.primary, fontSize: 18, fontWeight: '700' },
    eyebrow: { color: theme.colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
    title: { color: theme.colors.ink, fontSize: 36, fontWeight: '800', marginTop: 8, marginBottom: 22 },
    card: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 20, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: theme.colors.paper, padding: 18 },
    copy: { flex: 1 },
    heading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    cardTitle: { color: theme.colors.ink, fontSize: 17, fontWeight: '800' },
    description: { color: theme.colors.muted, fontSize: 13, lineHeight: 20, marginTop: 9 },
  });
}
