import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { theme } from '../../theme';

type AuthSubmitButtonProps = {
  label: string;
  busy: boolean;
  onPress: () => void;
};

export default function AuthSubmitButton({ label, busy, onPress }: AuthSubmitButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      style={styles.button}
    >
      {busy ? (
        <ActivityIndicator color={theme.colors.paper} />
      ) : (
        <>
          <Text style={styles.label}>{label}</Text>
          <Feather name="arrow-up-right" size={18} color={theme.colors.paper} />
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    marginTop: theme.spacing.xxs,
    paddingHorizontal: theme.spacing.lgSmall,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
  },
  label: {
    color: theme.colors.paper,
    fontSize: theme.typography.size.bodyLarge,
    fontWeight: theme.typography.weight.bold,
  },
});
