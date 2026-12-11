import React, { useState } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { Feather } from '@expo/vector-icons';
import { theme } from '../../theme';

type AuthFieldProps<TValues extends FieldValues> = {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  placeholder: string;
  error?: string;
  secure?: boolean;
  onFocus?: () => void;
};

export default function AuthField<TValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  error,
  secure = false,
  onFocus,
}: AuthFieldProps<TValues>) {
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.inputShell, error && styles.inputError]}>
            <TextInput
              style={styles.input}
              placeholder={placeholder}
              placeholderTextColor={theme.colors.placeholder}
              autoCapitalize="none"
              secureTextEntry={secure && !passwordVisible}
              onBlur={onBlur}
              onFocus={onFocus}
              onChangeText={onChange}
              onSubmitEditing={Keyboard.dismiss}
              returnKeyType="done"
              value={value}
            />
            {secure ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
                accessibilityState={{ selected: passwordVisible }}
                onPress={() => setPasswordVisible((visible) => !visible)}
                style={styles.visibilityButton}
              >
                <Feather
                  name={passwordVisible ? 'eye-off' : 'eye'}
                  size={18}
                  color={theme.colors.muted}
                />
              </Pressable>
            ) : null}
          </View>
        )}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: theme.spacing.mdCompact,
  },
  label: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.small,
    fontWeight: theme.typography.weight.bold,
    marginBottom: theme.spacing.smSmall,
  },
  inputShell: {
    height: 48,
    paddingLeft: theme.spacing.mdPlus,
    paddingRight: theme.spacing.xxs,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.inputSurface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    borderRadius: theme.radius.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    color: theme.colors.ink,
    fontSize: theme.typography.size.bodyLarge,
    paddingHorizontal: 0,
  },
  visibilityButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.size.caption,
    marginTop: theme.spacing.xsSmall,
  },
});
