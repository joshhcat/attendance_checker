import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';
import { UiCard } from '../components/ui/UiCard';
import { UiButton } from '../components/ui/UiButton';

export default function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        onLogin();
      }
    } catch (error: any) {
      Alert.alert('Login Error', error.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      Alert.alert('Success', 'Account created! Please login.');
    } catch (error: any) {
      Alert.alert('Sign Up Error', error.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  const dynamicStyles = StyleSheet.create({
    container: { backgroundColor: colors.background },
    title: { color: colors.text },
    subtitle: { color: colors.textSecondary },
    input: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      color: colors.text,
    },
    card: { borderColor: colors.border },
  });

  return (
    <KeyboardAvoidingView
      style={[styles.container, dynamicStyles.container]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.hero}>
        <Text style={[styles.title, dynamicStyles.title]}>Attendance</Text>
        <Text style={[styles.subtitle, dynamicStyles.subtitle]}>
          Sign in to check in/out and view your history
        </Text>
      </View>

      <UiCard style={[styles.card, dynamicStyles.card]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          Welcome back
        </Text>

        <View style={styles.form}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Email
          </Text>
          <TextInput
            style={[styles.input, dynamicStyles.input]}
            placeholder="name@company.com"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Password
          </Text>
          <TextInput
            style={[styles.input, dynamicStyles.input]}
            placeholder="••••••••"
            placeholderTextColor={colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          <UiButton
            title="Sign in"
            onPress={handleLogin}
            loading={loading}
            variant="primary"
          />
          <UiButton
            title="Create account"
            onPress={handleSignUp}
            disabled={loading}
            variant="ghost"
            size="md"
            style={styles.ghostButton}
          />
        </View>
      </UiCard>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    justifyContent: 'center',
  },
  hero: { marginBottom: 16 },
  title: { fontSize: 34, fontWeight: '900', letterSpacing: 0.2 },
  subtitle: { marginTop: 6, fontSize: 14, lineHeight: 20 },
  card: { padding: 18 },
  cardTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  form: { width: '100%', gap: 10 },
  label: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  input: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  ghostButton: { alignSelf: 'center', borderWidth: 0 },
});

