import React, { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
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
import { colors, fonts, radius, spacing, touchTarget } from '../../lib/theme';

export default function AdminBookingScreen() {
  const [filter, setFilter] = useState<'menunggu' | 'semua'>('menunggu');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadBookings = useCallback(async () => {
    setError(null);
    let query = supabase
      .from('bookings')
      .select('*, courts(id, nama, jenis, harga_per_jam), profiles(nama)')
      .order('mulai', { ascending: false });

    if (filter === 'menunggu') {
      query = query.eq('status', 'menunggu');
    }

    const { data, error: fetchError } = await query;
    if (fetchError) {
      setError('Data booking gagal dimuat. Periksa koneksi, lalu coba lagi.');
    } else {
      setBookings((data ?? []) as Booking[]);
    }
    setLoading(false);
    setRefreshing(false);
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      void loadBookings();
    }, [loadBookings])
  );

  const updateStatus = async (booking: Booking, nextStatus: 'disetujui' | 'ditolak') => {
    setProcessingId(booking.id);
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ status: nextStatus })
      .eq('id', booking.id);
    setProcessingId(null);

    if (updateError) {
      const msg = updateError.message.toLowerCase().includes('tidak_bentrok')
        ? 'Tidak bisa disetujui karena bentrok dengan booking lain pada lapangan dan jam yang sama.'
        : updateError.message;
      Alert.alert('Gagal', msg);
    } else {
      void loadBookings();
    }
  };

  const confirmReject = (booking: Booking) => {
    Alert.alert(
      'Tolak Booking',
      `Tolak permintaan booking dari ${booking.profiles?.nama ?? 'Pengguna'} untuk ${booking.courts?.nama ?? 'lapangan'} pukul ${formatJamWIB(booking.mulai)} WIB?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Tolak booking',
          style: 'destructive',
          onPress: () => void updateStatus(booking, 'ditolak'),
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="PANEL ADMIN"
        title="Persetujuan Booking"
        subtitle="Kelola permintaan masuk dengan cepat dan akurat."
      />

      <View style={styles.filterWrap}>
        <View style={styles.segmentRow}>
          <Pressable
            style={[styles.segmentBtn, filter === 'menunggu' && styles.segmentActive]}
            onPress={() => setFilter('menunggu')}
          >
            <Text style={[styles.segmentText, filter === 'menunggu' && styles.segmentTextActive]}>
              Menunggu
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segmentBtn, filter === 'semua' && styles.segmentActive]}
            onPress={() => setFilter('semua')}
          >
            <Text style={[styles.segmentText, filter === 'semua' && styles.segmentTextActive]}>
              Semua
            </Text>
          </Pressable>
        </View>
      </View>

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
            <SkeletonBlock height={148} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={148} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={148} />
          </>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon="clipboard-outline"
            title={
              filter === 'menunggu'
                ? 'Tidak ada antrean booking'
                : 'Belum ada data booking'
            }
            description={
              filter === 'menunggu'
                ? 'Semua permintaan booking sudah diproses.'
                : 'Data booking dari pelanggan akan muncul di sini.'
            }
          />
        ) : (
          bookings.map((item) => {
            const isPending = item.status === 'menunggu';
            const busy = processingId === item.id;

            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.headerRow}>
                  <View style={styles.titleBlock}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {item.profiles?.nama ?? 'Pengguna'}
                    </Text>
                    <Text style={styles.courtName} numberOfLines={1}>
                      {item.courts?.nama ?? `Lapangan #${item.court_id}`}
                    </Text>
                  </View>
                  <StatusBadge status={item.status} />
                </View>

                <View style={styles.metaGrid}>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={14} color={colors.teksRedup} />
                    <Text style={styles.metaText}>{formatTanggalWIB(item.mulai)}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={14} color={colors.teksRedup} />
                    <Text style={styles.metaText}>
                      {formatJamWIB(item.mulai)} – {formatJamWIB(item.selesai)} WIB
                    </Text>
                  </View>
                </View>

                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Total</Text>
                  <Text style={styles.priceText}>{formatRupiah(item.total_harga)}</Text>
                </View>

                {isPending ? (
                  <View style={styles.actionRow}>
                    <AppButton
                      title="Tolak"
                      variant="danger"
                      compact
                      disabled={busy}
                      icon="close-outline"
                      onPress={() => confirmReject(item)}
                      style={styles.actionFlex}
                    />
                    <AppButton
                      title="Setujui"
                      variant="approve"
                      compact
                      disabled={busy}
                      icon="checkmark-outline"
                      onPress={() => void updateStatus(item, 'disetujui')}
                      style={styles.actionFlex}
                    />
                  </View>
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
  filterWrap: {
    backgroundColor: colors.putih,
    borderBottomWidth: 1,
    borderBottomColor: colors.perak,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: colors.platinum,
    borderRadius: radius.button,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 44,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: colors.biruArena,
  },
  segmentText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.dongker,
  },
  segmentTextActive: {
    color: colors.putih,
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
    marginBottom: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  userName: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.teksRedup,
    marginBottom: 1,
  },
  courtName: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 26,
    color: colors.dongker,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.teksSekunder,
  },
  priceRow: {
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
    fontSize: 16,
    color: colors.biruArena,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    minHeight: touchTarget,
  },
  actionFlex: {
    flex: 1,
  },
});
