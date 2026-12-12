import React from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthenticatedUser } from '../../features/auth/authSlice';
import type { AppDispatch, RootState } from '../../store';
import { applyThemeMode, theme } from '../../theme';

export default function AccountRoute() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);
  const savedCount = useSelector((state: RootState) => state.favourites.length);
  const themeMode = useSelector((state: RootState) => state.settings.themeMode);
  applyThemeMode(themeMode);
  const styles = makeStyles();
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Cravely cook';

  async function signOut() {
    await SecureStore.deleteItemAsync('cravely-access-token');
    dispatch(clearAuthenticatedUser());
    router.replace('/');
  }

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 30 }]}>
      <Text style={styles.eyebrow}>YOUR CRAVELY ACCOUNT</Text>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.profileHero}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{fullName[0]?.toUpperCase() || 'C'}</Text></View>
        <View style={styles.profileCopy}>
          <Text style={styles.welcome}>WELCOME BACK</Text>
          <Text numberOfLines={1} style={styles.name}>{fullName}</Text>
          <Text numberOfLines={1} style={styles.username}>@{user?.username || 'cravely-cook'}</Text>
        </View>
        <Feather name="coffee" size={25} color="#79350F" />
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.navigate('/(tabs)/favourites')} style={styles.savedCard}>
        <View style={styles.actionIcon}><Feather name="heart" size={21} color={theme.colors.primary} /></View>
        <View style={styles.actionCopy}><Text style={styles.actionTitle}>Saved recipes</Text><Text style={styles.actionDescription}>Your personal recipe collection</Text></View>
        <Text style={styles.count}>{savedCount}</Text><Feather name="chevron-right" size={19} color={theme.colors.muted} />
      </Pressable>
      <Text style={styles.sectionLabel}>PREFERENCES</Text>
      <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={styles.actionCard}>
        <View style={styles.actionIcon}><Feather name="settings" size={20} color={theme.colors.primary} /></View>
        <View style={styles.actionCopy}><Text style={styles.actionTitle}>Settings</Text><Text style={styles.actionDescription}>Appearance and app preferences</Text></View>
        <Feather name="chevron-right" size={19} color={theme.colors.muted} />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={signOut} style={styles.signOut}>
        <Feather name="log-out" size={18} color={theme.colors.danger} /><Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

function makeStyles() { return StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 20, backgroundColor: theme.colors.canvas },
  eyebrow: { color: theme.colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: theme.colors.ink, fontSize: 36, fontWeight: '800', marginTop: 8, marginBottom: 20 },
  profileHero: { minHeight: 142, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: 23, backgroundColor: theme.colors.primary },
  avatar: { width: 66, height: 66, alignItems: 'center', justifyContent: 'center', borderRadius: 23, backgroundColor: '#FFFFFF' },
  avatarText: { color: theme.colors.primary, fontSize: 27, fontWeight: '800' },
  profileCopy: { flex: 1 },
  welcome: { color: '#FFE7D5', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 },
  name: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 5 },
  username: { color: '#FFE7D5', fontSize: 13, marginTop: 3 },
  savedCard: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: theme.colors.paper, padding: 14, marginTop: 18 },
  actionIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.paleOrange },
  actionCopy: { flex: 1 },
  actionTitle: { color: theme.colors.ink, fontSize: 14, fontWeight: '800' },
  actionDescription: { color: theme.colors.muted, fontSize: 11, marginTop: 4 },
  count: { minWidth: 28, textAlign: 'center', color: theme.colors.primary, fontSize: 15, fontWeight: '800' },
  sectionLabel: { color: theme.colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.3, marginTop: 28, marginBottom: 11 },
  actionCard: { minHeight: 74, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, borderWidth: 1, borderColor: theme.colors.line, backgroundColor: theme.colors.paper, paddingHorizontal: 14 },
  signOut: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 15, backgroundColor: theme.colors.errorSurface, marginTop: 22 },
  signOutText: { color: theme.colors.danger, fontSize: 14, fontWeight: '800' },
}); }
