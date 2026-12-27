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

export default function DaftarScreen() {
  const { signUp } = useAuth();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleDaftar = async () => {
    setError(null);
    setSuccess(null);

    if (!nama.trim() || !email.trim() || !password) {
      setError('Nama, email, dan kata sandi wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    setSubmitting(true);
    const { error: signUpError } = await signUp(nama, email, password);
    setSubmitting(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    setSuccess('Akun berhasil dibuat. Jika belum langsung masuk, silakan login.');
  };

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="MEMBER BARU"
        title="Daftar Akun"
        subtitle="Bergabung dan pesan lapangan favorit Anda dalam hitungan detik."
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
            <Text style={styles.cardTitle}>Data Pendaftaran</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.merah} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {success ? (
              <View style={styles.successBox}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={colors.hijauLapangan}
                />
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Nama Lengkap</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Budi Santoso"
                placeholderTextColor={colors.teksRedup}
                value={nama}
                onChangeText={setNama}
                editable={!submitting}
              />
            </View>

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
                placeholder="Minimal 6 karakter"
                placeholderTextColor={colors.teksRedup}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!submitting}
              />
            </View>

            <AppButton
              title="Daftar"
              onPress={handleDaftar}
              loading={submitting}
              icon="person-add-outline"
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Sudah punya akun? </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable hitSlop={8} style={styles.footerLinkWrap}>
                <Text style={styles.footerLink}>Masuk di sini</Text>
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
  successBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.latarSukses,
    borderWidth: 1,
    borderColor: colors.hijauLapangan,
    borderRadius: radius.button,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  successText: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.hijauLapangan,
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
