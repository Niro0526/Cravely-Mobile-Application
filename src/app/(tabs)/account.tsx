import React from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthenticatedUser } from '../../features/auth/authSlice';
import type { AppDispatch, RootState } from '../../store';
import { theme } from '../../theme';

export default function AccountRoute() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Cravely cook';

  async function signOut() {
    await SecureStore.deleteItemAsync('cravely-access-token');
    dispatch(clearAuthenticatedUser());
    router.replace('/');
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + theme.spacing.md,
          paddingBottom: insets.bottom + theme.spacing.xl,
        },
      ]}
    >
      <Text style={styles.eyebrow}>YOUR PROFILE</Text>
      <Text style={styles.title}>Account</Text>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Feather name="user" size={28} color={theme.colors.primary} />
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.username}>
          {user?.username ? `@${user.username}` : 'Signed in to Cravely'}
        </Text>
      </View>
      <Pressable accessibilityRole="button" onPress={signOut} style={styles.signOut}>
        <Feather name="log-out" size={18} color={theme.colors.danger} />
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.gutter,
    backgroundColor: theme.colors.canvas,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: theme.typography.size.tiny,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.label,
  },
  title: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.display,
    lineHeight: theme.typography.lineHeight.display,
    fontWeight: theme.typography.weight.heavy,
    marginTop: theme.spacing.smPlus,
    marginBottom: theme.spacing.xlMedium,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.card,
    backgroundColor: theme.colors.paper,
    borderWidth: 1,
    borderColor: theme.colors.subtleBorder,
    borderRadius: theme.radius.cardLarge,
  },
  avatar: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.paleOrange,
    borderRadius: 38,
    marginBottom: theme.spacing.md,
  },
  name: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.title,
    fontWeight: theme.typography.weight.heavy,
    textAlign: 'center',
  },
  username: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.body,
    marginTop: theme.spacing.xsSmall,
  },
  signOut: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.lg,
    backgroundColor: theme.colors.paper,
    borderWidth: 1,
    borderColor: theme.colors.line,
    borderRadius: theme.radius.md,
  },
  signOutText: {
    color: theme.colors.danger,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.bold,
  },
});
