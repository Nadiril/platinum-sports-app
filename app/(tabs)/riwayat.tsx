import React, { useCallback, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import {
  Booking,
  formatJamWIB,
  formatRupiah,
  formatTanggalWIB,
} from '../../lib/types';
import { ArenaHeader } from '../../components/ArenaHeader';
import { AppButton } from '../../components/AppButton';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, ErrorState, SkeletonBlock } from '../../components/StateViews';
import { colors, fonts, radius, spacing } from '../../lib/theme';

export default function RiwayatScreen() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadBookings = useCallback(async () => {
    if (!user) return;
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('bookings')
      .select('*, courts(id, nama, jenis, harga_per_jam)')
      .eq('user_id', user.id)
      .order('mulai', { ascending: false });

    if (fetchError) {
      setError('Riwayat booking gagal dimuat. Periksa koneksi, lalu coba lagi.');
    } else {
      setBookings((data ?? []) as Booking[]);
    }
    setLoading(false);
    setRefreshing(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void loadBookings();
    }, [loadBookings])
  );

  const handleCancel = (booking: Booking) => {
    Alert.alert(
      'Batalkan Booking',
      `Apakah Anda yakin ingin membatalkan booking ${booking.courts?.nama ?? 'lapangan'} pada ${formatTanggalWIB(booking.mulai)} pukul ${formatJamWIB(booking.mulai)} WIB?`,
      [
        { text: 'Tidak', style: 'cancel' },
        {
          text: 'Batalkan booking',
          style: 'destructive',
          onPress: async () => {
            setCancellingId(booking.id);
            const { error: rpcError } = await supabase.rpc('batalkan_booking', {
              p_id: booking.id,
            });
            setCancellingId(null);
            if (rpcError) {
              Alert.alert('Gagal', rpcError.message);
            } else {
              void loadBookings();
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="AKTIVITAS ANDA"
        title="Riwayat Booking"
        subtitle="Pantau status pemesanan lapangan Anda."
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadBookings();
            }}
            colors={[colors.biruArena]}
          />
        }
      >
        {error ? (
          <ErrorState message={error} onRetry={loadBookings} />
        ) : loading ? (
          <>
            <SkeletonBlock height={140} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={140} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={140} />
          </>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="Belum ada booking"
            description="Belum ada booking. Pilih lapangan untuk mulai."
          />
        ) : (
          bookings.map((item) => {
            const canCancel =
              (item.status === 'menunggu' || item.status === 'disetujui') &&
              new Date(item.mulai).getTime() > Date.now();
            const isFutsal = item.courts?.jenis === 'futsal';

            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.headerRow}>
                  <View style={styles.titleBlock}>
                    <Text style={styles.sportCaption}>
                      {isFutsal ? 'FUTSAL' : 'BADMINTON'}
                    </Text>
                    <Text style={styles.courtName} numberOfLines={1}>
                      {item.courts?.nama ?? `Lapangan #${item.court_id}`}
                    </Text>
                  </View>
                  <StatusBadge status={item.status} />
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="calendar-outline" size={15} color={colors.teksRedup} />
                  <Text style={styles.metaText}>{formatTanggalWIB(item.mulai)}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Ionicons name="time-outline" size={15} color={colors.teksRedup} />
                  <Text style={styles.metaText}>
                    {formatJamWIB(item.mulai)} – {formatJamWIB(item.selesai)} WIB
                  </Text>
                </View>

                <View style={styles.footerRow}>
                  <Text style={styles.priceLabel}>Total harga</Text>
                  <Text style={styles.priceText}>{formatRupiah(item.total_harga)}</Text>
                </View>

                {canCancel ? (
                  <AppButton
                    title={cancellingId === item.id ? 'Membatalkan...' : 'Batalkan booking'}
                    variant="danger"
                    compact
                    disabled={cancellingId === item.id}
                    onPress={() => handleCancel(item)}
                    icon="close-circle-outline"
                    style={styles.cancelBtn}
                  />
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.platinum,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  titleBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  sportCaption: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.teksRedup,
    marginBottom: 2,
  },
  courtName: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.dongker,
    lineHeight: 26,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.teksSekunder,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.platinum,
  },
  priceLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksRedup,
  },
  priceText: {
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.biruArena,
  },
  cancelBtn: {
    marginTop: spacing.md,
  },
});
