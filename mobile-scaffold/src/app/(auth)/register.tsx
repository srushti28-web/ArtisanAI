
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Link, useRouter } from 'expo-router';

import AuthInput from '@/features/auth/components/AuthInput';
import LanguagePicker from '@/features/auth/components/LanguagePicker';
import { useLanguage } from '@/features/localization/useLanguage';
import { useAuth } from '@/features/auth/context/AuthContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [artisanId, setArtisanId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { language, changeLanguage } = useLanguage();

  async function handleRegister() {
    if (!name.trim() || !artisanId.trim() || !password || !confirmPassword) {
      Alert.alert('Missing information', 'Please complete all fields.');
      return;
    }

    if (artisanId.trim().length < 3) {
      Alert.alert('Invalid Artisan ID', 'Your Artisan ID must contain at least 3 characters.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Weak password', 'Use at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Your passwords do not match.');
      return;
    }

    try {
      setIsSubmitting(true);

      await register({
        full_name: name.trim(),
        preferred_language: language,
        artisan_id: artisanId.trim().toUpperCase(),
        password,
      });

      Alert.alert(
        'Account created!',
        'Your artisan account has been registered successfully.',
        [
          {
            text: 'Continue to login',
            onPress: () => router.replace('/(auth)/login'),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Registration failed',
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>ArtisianAI</Text>

        <Text style={styles.title}>Join our community</Text>

        <Text style={styles.subtitle}>
          Create your artisan account and bring your craft to a wider world.
        </Text>

        <View style={styles.form}>
          <AuthInput
            label="Full name"
            placeholder="Enter your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <LanguagePicker
            value={language}
            onChange={changeLanguage}
          />

          <AuthInput
            label="Artisan ID"
            placeholder="Choose your Artisan ID"
            value={artisanId}
            onChangeText={setArtisanId}
            autoCapitalize="characters"
            autoCorrect={false}
          />

          <AuthInput
            label="Password"
            placeholder="Create a password"
            value={password}
            onChangeText={setPassword}
            secure
          />

          <AuthInput
            label="Confirm password"
            placeholder="Enter password again"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secure
          />

          <Pressable
            style={[
              styles.button,
              isSubmitting && styles.buttonDisabled,
            ]}
            onPress={handleRegister}
            disabled={isSubmitting}
          >
            <Text style={styles.buttonText}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already registered? </Text>

          <Link href="/(auth)/login" style={styles.link}>
            Sign in
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F6EF',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 26,
    paddingVertical: 45,
  },
  brand: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#28634D',
    marginBottom: 38,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#303A32',
  },
  subtitle: {
    color: '#858176',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
    marginBottom: 28,
  },
  form: {
    gap: 19,
  },
  button: {
    height: 54,
    backgroundColor: '#28634D',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerText: {
    color: '#77746B',
  },
  link: {
    color: '#28634D',
    fontWeight: '700',
  },
});
