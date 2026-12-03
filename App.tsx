import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import { login, register } from './src/api/auth';
import { loginSchema, registerSchema } from './src/features/auth/validation';
import { theme } from './src/theme';

type LoginValues = { username: string; password: string };
type RegisterValues = { firstName: string; lastName: string; username: string; password: string };

export default function App() {
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [signedInName, setSignedInName] = useState('');
  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { username: '', password: '' } });
  const registerForm = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { firstName: '', lastName: '', username: '', password: '' } });

  async function submitLogin(values: LoginValues) {
    setBusy(true); setNotice('');
    try { const session = await login(values.username, values.password); await SecureStore.setItemAsync('cravely-access-token', session.accessToken); setSignedInName(session.user.firstName || session.user.username); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Unable to sign in. Check your details and try again.'); }
    finally { setBusy(false); }
  }

  async function submitRegister(values: RegisterValues) {
    setBusy(true); setNotice('');
    try { await register(values.firstName, values.lastName, values.username, values.password); setCreating(false); loginForm.setValue('username', values.username); loginForm.setValue('password', values.password); setNotice('Demo profile created. Sign in with your new details.'); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Could not create your profile. Try again.'); }
    finally { setBusy(false); }
  }

  async function signOut() { await SecureStore.deleteItemAsync('cravely-access-token'); setSignedInName(''); }

  if (signedInName) return <View style={styles.welcome}><StatusBar barStyle="dark-content"/><View style={styles.mark}><Feather name="check" size={26} color="white"/></View><Text style={styles.eyebrow}>SIGNED IN SUCCESSFULLY</Text><Text style={styles.title}>Welcome, {signedInName}.</Text><Text style={styles.copy}>Your Cravely account is ready. Your secure sign-in is saved on this device.</Text><Pressable style={styles.switch} onPress={() => void signOut()}><Text style={styles.switchText}>Sign out</Text></Pressable></View>;

  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <StatusBar barStyle="dark-content"/>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.brandRow}><View style={styles.brandMark}><Feather name="coffee" size={20} color="white"/></View><Text style={styles.brand}>cravely</Text></View>
      <View style={styles.hero}><Text style={styles.eyebrow}>A LITTLE INSPIRATION, EVERY DAY</Text><Text style={styles.title}>{creating ? 'Join the table.' : 'Find your next\nfavourite.'}</Text><Text style={styles.copy}>Fresh ideas, comforting classics, and something delicious to make tonight.</Text></View>
      <View style={styles.card}><Text style={styles.formTitle}>{creating ? 'Create your account' : 'Welcome back'}</Text>
        {creating ? <>
          <Field control={registerForm.control} name="firstName" label="First name" placeholder="Jamie" error={registerForm.formState.errors.firstName?.message}/>
          <Field control={registerForm.control} name="lastName" label="Last name" placeholder="Parker" error={registerForm.formState.errors.lastName?.message}/>
          <Field control={registerForm.control} name="username" label="Username" placeholder="Choose a username" error={registerForm.formState.errors.username?.message}/>
          <Field control={registerForm.control} name="password" label="Password" placeholder="At least 6 characters" secure error={registerForm.formState.errors.password?.message}/>
          {!!notice && <Text style={styles.notice}>{notice}</Text>}
          <Primary label="Create account" busy={busy} onPress={registerForm.handleSubmit(submitRegister)}/>
          <Pressable style={styles.switch} onPress={() => { setCreating(false); setNotice(''); }}><Text style={styles.switchText}>Already have an account? <Text style={styles.accent}>Sign in</Text></Text></Pressable>
        </> : <>
          <Field control={loginForm.control} name="username" label="Username" placeholder="Your username" error={loginForm.formState.errors.username?.message}/>
          <Field control={loginForm.control} name="password" label="Password" placeholder="Your password" secure error={loginForm.formState.errors.password?.message}/>
          {!!notice && <Text style={styles.notice}>{notice}</Text>}
          <Primary label="Sign in" busy={busy} onPress={loginForm.handleSubmit(submitLogin)}/>
          <Pressable style={styles.switch} onPress={() => { setCreating(true); setNotice(''); }}><Text style={styles.switchText}>New to Cravely? <Text style={styles.accent}>Create an account</Text></Text></Pressable>
        </>}
      </View><Text style={styles.foot}>Good food starts with a good idea.</Text>
    </ScrollView>
  </KeyboardAvoidingView>;
}

function Field({ control, name, label, placeholder, error, secure = false }: { control: any; name: string; label: string; placeholder: string; error?: string; secure?: boolean }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><Controller control={control} name={name} render={({ field: { onChange, onBlur, value } }) => <TextInput style={[styles.input, error && styles.inputError]} placeholder={placeholder} placeholderTextColor="#A2AAA1" autoCapitalize="none" secureTextEntry={secure} onBlur={onBlur} onChangeText={onChange} value={value}/>}/>{!!error && <Text style={styles.error}>{error}</Text>}</View>;
}

function Primary({ label, busy, onPress }: { label: string; busy: boolean; onPress: () => void }) { return <Pressable disabled={busy} onPress={onPress} style={styles.primary}>{busy ? <ActivityIndicator color="white"/> : <><Text style={styles.primaryText}>{label}</Text><Feather name="arrow-up-right" size={18} color="white"/></>}</Pressable>; }

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.canvas }, content: { flexGrow: 1, paddingHorizontal: 25, paddingTop: 62, paddingBottom: 30 }, brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, brandMark: { height: 38, width: 38, borderRadius: 13, backgroundColor: theme.colors.green, alignItems: 'center', justifyContent: 'center' }, brand: { color: theme.colors.ink, fontSize: 23, fontWeight: '800', letterSpacing: -1.2 }, hero: { marginTop: 48, marginBottom: 28 }, eyebrow: { color: theme.colors.green, letterSpacing: 1.5, fontSize: 10, fontWeight: '800' }, title: { color: theme.colors.ink, fontSize: 38, lineHeight: 44, letterSpacing: -1.6, fontWeight: '800', marginTop: 11 }, copy: { color: theme.colors.muted, fontSize: 14, lineHeight: 22, marginTop: 12 }, card: { backgroundColor: 'white', borderRadius: 23, padding: 21, borderWidth: 1, borderColor: '#EFF0E9' }, formTitle: { color: theme.colors.ink, fontSize: 20, fontWeight: '800', marginBottom: 17 }, field: { marginBottom: 13 }, label: { color: theme.colors.ink, fontSize: 12, fontWeight: '700', marginBottom: 7 }, input: { borderWidth: 1, borderColor: theme.colors.line, borderRadius: 12, height: 48, paddingHorizontal: 14, color: theme.colors.ink, fontSize: 14, backgroundColor: '#FCFCFA' }, inputError: { borderColor: theme.colors.danger }, error: { color: theme.colors.danger, fontSize: 11, marginTop: 5 }, notice: { color: theme.colors.danger, fontSize: 12, marginBottom: 13, lineHeight: 17 }, primary: { backgroundColor: theme.colors.green, minHeight: 50, borderRadius: 14, paddingHorizontal: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 4 }, primaryText: { color: 'white', fontSize: 14, fontWeight: '700' }, switch: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14, minHeight: 48 }, switchText: { color: theme.colors.muted, fontSize: 12 }, accent: { color: theme.colors.green, fontWeight: '800' }, foot: { textAlign: 'center', color: '#9AA197', fontSize: 11, marginTop: 21 }, welcome: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 15, backgroundColor: theme.colors.canvas }, mark: { height: 58, width: 58, borderRadius: 20, backgroundColor: theme.colors.green, alignItems: 'center', justifyContent: 'center' },
});
