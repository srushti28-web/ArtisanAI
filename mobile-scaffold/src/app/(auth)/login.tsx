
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
import { useTranslation } from 'react-i18next';

import AuthInput from '@/features/auth/components/AuthInput';
import { useAuth } from '@/features/auth/context/AuthContext';

export default function LoginScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { login } = useAuth();

  const [artisanId, setArtisanId] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    if (!artisanId.trim() || !password) {
      Alert.alert(
        t('missingInformation', 'Missing information'),
        t('loginValidation', 'Enter your Artisan ID and password.')
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await login({
        artisan_id: artisanId.trim().toUpperCase(),
        password,
      });

      router.replace('/dashboard');
    } catch (error) {
      Alert.alert(
        t('loginFailed', 'Login failed'),
        error instanceof Error
          ? error.message
          : t('somethingWentWrong', 'Something went wrong. Please try again.')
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
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>A</Text>
          </View>

          <Text style={styles.brandName}>ArtisianAI</Text>

          <Text style={styles.tagline}>
            Tradition meets technology.
          </Text>
        </View>

        <View style={styles.heading}>
          <Text style={styles.title}>
            {t('welcome')}
          </Text>

          <Text style={styles.subtitle}>
            {t('loginSubtitle')}
          </Text>
        </View>

        <View style={styles.form}>
          <AuthInput
            label={t('artisanId')}
            placeholder={t('enterArtisanId', 'Enter your Artisan ID')}
            value={artisanId}
            onChangeText={setArtisanId}
            autoCapitalize="characters"
            autoCorrect={false}
          />

          <AuthInput
            label={t('password')}
            placeholder={t('enterPassword', 'Enter your password')}
            value={password}
            onChangeText={setPassword}
            secure
          />

          <Pressable
            style={[
              styles.button,
              isSubmitting && styles.buttonDisabled,
            ]}
            onPress={handleLogin}
            disabled={isSubmitting}
          >
            <Text style={styles.buttonText}>
              {isSubmitting
                ? t('signingIn', 'Signing in...')
                : t('signIn')}
            </Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {t('newToArtisianAI')}{' '}
          </Text>

          <Link href="/(auth)/register" style={styles.link}>
            {t('createAccount')}
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F6EF' },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingVertical: 45,
  },
  brand: { alignItems: 'center', marginBottom: 55 },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#28634D',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoText: { color: '#FFFFFF', fontSize: 30, fontWeight: 'bold' },
  brandName: { fontSize: 27, fontWeight: 'bold', color: '#28634D' },
  tagline: { color: '#858176', fontSize: 13, marginTop: 5 },
  heading: { marginBottom: 28 },
  title: { fontSize: 29, fontWeight: '700', color: '#303A32' },
  subtitle: {
    fontSize: 14,
    color: '#858176',
    marginTop: 8,
    lineHeight: 21,
  },
  form: { gap: 21 },
  button: {
    height: 54,
    backgroundColor: '#28634D',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
  },
  footerText: { color: '#77746B' },
  link: { color: '#28634D', fontWeight: '700' },
});
