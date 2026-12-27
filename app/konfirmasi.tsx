import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import {
  buildIsoWIB,
  formatRupiah,
  formatTanggalWIB,
} from '../lib/types';
import { ArenaHeader } from '../components/ArenaHeader';
import { AppButton } from '../components/AppButton';
import { TicketCard } from '../components/TicketCard';
import { colors, fonts, radius, spacing } from '../lib/theme';

export default function KonfirmasiScreen() {
  const params = useLocalSearchParams<{
    courtId: string;
    courtNama: string;
    courtJenis: string;
    hargaPerJam: string;
    tanggal: string;
    jamMulai: string;
    jamSelesai: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const courtId = Number(params.courtId);
  const hargaPerJam = Number(params.hargaPerJam ?? 0);
  const jamMulai = Number(params.jamMulai ?? 0);
  const jamSelesai = Number(params.jamSelesai ?? 0);
  const durasi = Math.max(0, jamSelesai - jamMulai);
  const totalHarga = hargaPerJam * durasi;
  const jenis = params.courtJenis === 'futsal' ? 'futsal' : 'badminton';

  const mulaiIso = params.tanggal ? buildIsoWIB(params.tanggal, jamMulai) : '';
  const selesaiIso = params.tanggal ? buildIsoWIB(params.tanggal, jamSelesai) : '';

  const handleConfirm = async () => {
    setError(null);
    setSubmitting(true);
    const { error: insertError } = await supabase.from('bookings').insert({
      court_id: courtId,
      mulai: mulaiIso,
      selesai: selesaiIso,
    });
    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    Alert.alert(
      'Booking Terkirim',
      'Permintaan booking Anda berhasil dikirim dengan status menunggu persetujuan admin.',
      [
        {
          text: 'Lihat Riwayat',
          onPress: () => router.replace('/(tabs)/riwayat'),
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />

      <ArenaHeader
        eyebrow="LANGKAH TERAKHIR"
        title="Konfirmasi Booking"
        subtitle="Periksa kembali detail tiket bermain Anda."
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.merah} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TicketCard
          courtNama={params.courtNama ?? '-'}
          jenis={jenis}
          tanggal={mulaiIso ? formatTanggalWIB(mulaiIso) : params.tanggal ?? '-'}
          waktu={`${String(jamMulai).padStart(2, '0')}.00 – ${String(jamSelesai).padStart(2, '0')}.00`}
          durasi={durasi}
          hargaPerJam={formatRupiah(hargaPerJam)}
          totalHarga={formatRupiah(totalHarga)}
        />

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color={colors.biruArena} />
          <Text style={styles.infoText}>
            Pembayaran dilakukan di lokasi. Booking akan aktif setelah disetujui oleh admin.
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footerBar, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <AppButton
          title="Booking lapangan"
          onPress={handleConfirm}
          loading={submitting}
          icon="checkmark-circle-outline"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.platinum,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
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
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.merah,
    fontSize: 14,
    lineHeight: 20,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.latarBiruMuda,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: 'rgba(18,51,143,0.16)',
    padding: spacing.lg,
  },
  infoText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.dongker,
  },
  footerBar: {
    backgroundColor: colors.putih,
    borderTopWidth: 1,
    borderTopColor: colors.perak,
    padding: spacing.lg,
  },
});
