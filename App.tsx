import React, { useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { login, register } from './src/api/auth';
import AuthField from './src/features/auth/AuthField';
import AuthSubmitButton from './src/features/auth/AuthSubmitButton';
import { setAuthenticatedUser } from './src/features/auth/authSlice';
import { loginSchema, registerSchema } from './src/features/auth/validation';
import type { AppDispatch } from './src/store';
import { theme } from './src/theme';

type LoginValues = {
  username: string;
  password: string;
};

type RegisterValues = {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
};

export default function App() {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeIsSuccess, setNoticeIsSuccess] = useState(false);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });
  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', username: '', password: '' },
  });

  async function submitLogin(values: LoginValues) {
    setBusy(true);
    clearNotice();

    try {
      const session = await login(values.username, values.password);
      await SecureStore.setItemAsync('cravely-access-token', session.accessToken);
      dispatch(setAuthenticatedUser(session.user));
      router.replace('/search');
    } catch (error) {
      setNotice(getErrorMessage(error, 'Unable to sign in. Check your details and try again.'));
    } finally {
      setBusy(false);
    }
  }

  async function submitRegister(values: RegisterValues) {
    setBusy(true);
    clearNotice();

    try {
      await register(values.firstName, values.lastName, values.username, values.password);
      setCreating(false);
      loginForm.setValue('username', values.username.trim());
      loginForm.setValue('password', values.password);
      setNoticeIsSuccess(true);
      setNotice('Account saved securely on this device. Sign in with your new details.');
    } catch (error) {
      setNotice(getErrorMessage(error, 'Could not create your profile. Try again.'));
    } finally {
      setBusy(false);
    }
  }

  function clearNotice() {
    setNotice('');
    setNoticeIsSuccess(false);
  }

  function getErrorMessage(error: unknown, fallback: string) {
    return error instanceof Error ? error.message : fallback;
  }

  function showPasswordField() {
    scrollRef.current?.scrollToEnd({ animated: true });
  }

  function switchMode(nextCreating: boolean) {
    setCreating(nextCreating);
    clearNotice();
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 24 : 0}
    >
      <StatusBar barStyle="dark-content" />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + theme.spacing.md }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Image
              source={require('./assets/cravely-mark.png')}
              style={styles.brandLogo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.brand}>cravely</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>A LITTLE INSPIRATION, EVERY DAY</Text>
          <Text style={styles.title}>
            {creating ? 'Join the table.' : 'Find your next\nfavourite.'}
          </Text>
          <Text style={styles.copy}>
            Fresh ideas, comforting classics, and something delicious to make tonight.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.formTitle}>
            {creating ? 'Create your account' : 'Welcome back'}
          </Text>
          {creating ? (
            <>
              <AuthField
                control={registerForm.control}
                name="firstName"
                label="First name"
                placeholder="Jamie"
                error={registerForm.formState.errors.firstName?.message}
              />
              <AuthField
                control={registerForm.control}
                name="lastName"
                label="Last name"
                placeholder="Parker"
                error={registerForm.formState.errors.lastName?.message}
              />
              <AuthField
                control={registerForm.control}
                name="username"
                label="Username"
                placeholder="Choose a username"
                error={registerForm.formState.errors.username?.message}
              />
              <AuthField
                control={registerForm.control}
                name="password"
                label="Password"
                placeholder="At least 6 characters"
                secure
                onFocus={showPasswordField}
                error={registerForm.formState.errors.password?.message}
              />
              <Notice message={notice} success={noticeIsSuccess} />
              <AuthSubmitButton
                label="Create account"
                busy={busy}
                onPress={registerForm.handleSubmit(submitRegister)}
              />
              <Pressable style={styles.switch} onPress={() => switchMode(false)}>
                <Text style={styles.switchText}>
                  Already have an account? <Text style={styles.accent}>Sign in</Text>
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <AuthField
                control={loginForm.control}
                name="username"
                label="Username"
                placeholder="Your username"
                error={loginForm.formState.errors.username?.message}
              />
              <AuthField
                control={loginForm.control}
                name="password"
                label="Password"
                placeholder="Your password"
                secure
                onFocus={showPasswordField}
                error={loginForm.formState.errors.password?.message}
              />
              <Notice message={notice} success={noticeIsSuccess} />
              <AuthSubmitButton
                label="Sign in"
                busy={busy}
                onPress={loginForm.handleSubmit(submitLogin)}
              />
              <Pressable style={styles.switch} onPress={() => switchMode(true)}>
                <Text style={styles.switchText}>
                  New to Cravely? <Text style={styles.accent}>Create an account</Text>
                </Text>
              </Pressable>
            </>
          )}
        </View>
        <Text style={styles.foot}>Good food starts with a good idea.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Notice({ message, success }: { message: string; success: boolean }) {
  if (!message) return null;

  return (
    <Text
      accessibilityRole="alert"
      style={[styles.notice, success && styles.successNotice]}
    >
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.gutter,
    paddingBottom: theme.spacing.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  brandMark: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.paleOrange,
    borderRadius: theme.radius.control,
  },
  brandLogo: {
    width: 30,
    height: 30,
  },
  brand: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.brand,
    fontWeight: theme.typography.weight.heavy,
    letterSpacing: theme.typography.tracking.brand,
  },
  hero: {
    marginTop: theme.spacing.hero,
    marginBottom: theme.spacing.xlMedium,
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
    letterSpacing: theme.typography.tracking.display,
    marginTop: theme.spacing.smPlus,
  },
  copy: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.bodyLarge,
    lineHeight: theme.typography.lineHeight.relaxed,
    marginTop: theme.spacing.mdSmall,
  },
  card: {
    padding: theme.spacing.card,
    backgroundColor: theme.colors.paper,
    borderWidth: 1,
    borderColor: theme.colors.subtleBorder,
    borderRadius: theme.radius.cardLarge,
  },
  formTitle: {
    color: theme.colors.ink,
    fontSize: theme.typography.size.title,
    fontWeight: theme.typography.weight.heavy,
    marginBottom: theme.spacing.mdLarge,
  },
  notice: {
    color: theme.colors.danger,
    fontSize: theme.typography.size.small,
    lineHeight: theme.typography.lineHeight.tight,
    marginBottom: theme.spacing.mdCompact,
  },
  successNotice: {
    color: theme.colors.primary,
  },
  switch: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.mdPlus,
  },
  switchText: {
    color: theme.colors.muted,
    fontSize: theme.typography.size.small,
  },
  accent: {
    color: theme.colors.primary,
    fontWeight: theme.typography.weight.heavy,
  },
  foot: {
    color: theme.colors.softMuted,
    fontSize: theme.typography.size.caption,
    textAlign: 'center',
    marginTop: theme.spacing.card,
  },
});
