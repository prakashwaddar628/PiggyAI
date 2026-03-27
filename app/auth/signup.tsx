import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { authService } from '../../src/api/authService';
import { COLORS, SPACING, FONT, RADIUS } from '../../src/constants/theme';

export default function SignupScreen() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', first_name: '', last_name: '', phone_number: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleSignup = async () => {
    if (!form.username || !form.password || !form.email) {
      Alert.alert('Missing Fields', 'Username, email, and password are required.');
      return;
    }
    setLoading(true);
    try {
      await authService.register(form);
      router.replace('/(tabs)');
    } catch (e: any) {
      const errors = e?.response?.data;
      const msg = errors ? Object.values(errors).flat().join('\n') : 'Registration failed.';
      Alert.alert('Sign Up Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const fields: { key: keyof typeof form; placeholder: string; secure?: boolean; keyboard?: any }[] = [
    { key: 'first_name', placeholder: 'First Name' },
    { key: 'last_name', placeholder: 'Last Name' },
    { key: 'username', placeholder: 'Username *' },
    { key: 'email', placeholder: 'Email *', keyboard: 'email-address' },
    { key: 'phone_number', placeholder: 'Phone Number', keyboard: 'phone-pad' },
    { key: 'password', placeholder: 'Password *', secure: true },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.inner} showsVerticalScrollIndicator={false}>
        <Text style={styles.piggy}>🐷</Text>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Start saving smarter today</Text>

        <View style={styles.card}>
          {fields.map((f) => (
            <TextInput
              key={f.key}
              style={styles.input}
              placeholder={f.placeholder}
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              secureTextEntry={f.secure}
              keyboardType={f.keyboard}
              value={form[f.key]}
              onChangeText={set(f.key)}
            />
          ))}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.btnText}>Create Account 🎯</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.link}>Already have an account? <Text style={styles.linkBold}>Log in</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  inner: { flexGrow: 1, justifyContent: 'center', padding: SPACING.lg },
  piggy: { fontSize: 52, textAlign: 'center', marginBottom: SPACING.sm },
  title: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  subtitle: { fontSize: FONT.md, color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.xl },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    backgroundColor: COLORS.surfaceLight,
    color: COLORS.text,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    fontSize: FONT.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btn: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: COLORS.white, fontSize: FONT.lg, fontWeight: '700' },
  link: { color: COLORS.textMuted, textAlign: 'center', fontSize: FONT.sm },
  linkBold: { color: COLORS.primary, fontWeight: '700' },
});
