import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/auth';
import { ArenaHeader } from '../../components/ArenaHeader';
import { AppButton } from '../../components/AppButton';
import { colors, fonts, radius, spacing, touchTarget } from '../../lib/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    const { error: signInError } = await signIn(email, password);
    setSubmitting(false);

    if (signInError) {
      setError(
        signInError === 'Invalid login credentials'
          ? 'Email atau kata sandi salah. Periksa kembali, lalu coba lagi.'
          : signInError
      );
    }
  };

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="SELAMAT DATANG DI"
        title="Platinum Sports"
        subtitle="Masuk untuk memesan lapangan futsal & badminton."
        tall
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Masuk Akun</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.merah} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="nama@email.com"
                placeholderTextColor={colors.teksRedup}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                editable={!submitting}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Kata Sandi</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan kata sandi"
                placeholderTextColor={colors.teksRedup}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!submitting}
              />
            </View>

            <AppButton
              title="Masuk"
              onPress={handleLogin}
              loading={submitting}
              icon="log-in-outline"
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Belum punya akun? </Text>
            <Link href="/(auth)/daftar" asChild>
              <Pressable hitSlop={8} style={styles.footerLinkWrap}>
                <Text style={styles.footerLink}>Daftar sekarang</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.platinum,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  card: {
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.xl,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.dongker,
    marginBottom: spacing.lg,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.latarError,
    borderWidth: 1,
    borderColor: colors.merah,
    borderRadius: radius.button,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.merah,
    fontSize: 14,
    lineHeight: 20,
  },
  field: {
    marginBottom: spacing.lg,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.dongker,
    marginBottom: spacing.sm,
  },
  input: {
    height: touchTarget,
    borderWidth: 1,
    borderColor: colors.perak,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.dongker,
    backgroundColor: colors.putih,
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
    minHeight: touchTarget,
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.teksSekunder,
  },
  footerLinkWrap: {
    minHeight: touchTarget,
    justifyContent: 'center',
  },
  footerLink: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.biruArena,
  },
});
