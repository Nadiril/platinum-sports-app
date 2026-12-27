import React, { useCallback, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import {
  Booking,
  Court,
  formatJamWIB,
  formatRupiah,
  formatTanggalWIB,
} from '../../lib/types';
import { ArenaHeader } from '../../components/ArenaHeader';
import { CourtCard } from '../../components/CourtCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState, ErrorState, SkeletonBlock } from '../../components/StateViews';
import { colors, fonts, radius, spacing } from '../../lib/theme';

export default function BerandaScreen() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [courts, setCourts] = useState<Court[]>([]);
  const [nextBooking, setNextBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [courtsRes, bookingRes] = await Promise.all([
        supabase.from('courts').select('*').eq('aktif', true).order('id'),
        user
          ? supabase
              .from('bookings')
              .select('*, courts(id, nama, jenis, harga_per_jam)')
              .eq('user_id', user.id)
              .in('status', ['menunggu', 'disetujui'])
              .gte('mulai', new Date().toISOString())
              .order('mulai', { ascending: true })
              .limit(1)
          : Promise.resolve({ data: [], error: null }),
      ]);

      if (courtsRes.error) {
        setError('Data lapangan gagal dimuat. Periksa koneksi, lalu coba lagi.');
      } else {
        setCourts((courtsRes.data ?? []) as Court[]);
      }

      if (!bookingRes.error && bookingRes.data && bookingRes.data.length > 0) {
        setNextBooking(bookingRes.data[0] as Booking);
      } else {
        setNextBooking(null);
      }
    } catch {
      setError('Data gagal dimuat. Periksa koneksi, lalu coba lagi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    void loadData();
  };

  const futsalCount = courts.filter((c) => c.jenis === 'futsal').length;
  const badmintonCount = courts.filter((c) => c.jenis === 'badminton').length;

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="PLATINUM SPORTS"
        title={`Halo, ${profile?.nama ?? 'Pemain'}`}
        subtitle="Siap bermain hari ini?"
        tall
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.biruArena]}
          />
        }
      >
        {/* Category selector */}
        <View style={styles.categoryRow}>
          <Pressable
            style={styles.categoryCard}
            onPress={() =>
              router.push({ pathname: '/(tabs)/jadwal', params: { jenis: 'futsal' } })
            }
          >
            <View style={[styles.categoryIconBox, { backgroundColor: colors.latarSukses }]}>
              <Ionicons name="football-outline" size={26} color={colors.hijauLapangan} />
            </View>
            <View style={styles.categoryTextWrap}>
              <Text style={styles.categoryTitle}>Futsal</Text>
              <Text style={styles.categoryCount}>{futsalCount} lapangan</Text>
            </View>
          </Pressable>

          <Pressable
            style={styles.categoryCard}
            onPress={() =>
              router.push({ pathname: '/(tabs)/jadwal', params: { jenis: 'badminton' } })
            }
          >
            <View style={[styles.categoryIconBox, { backgroundColor: colors.latarBiruMuda }]}>
              <MaterialCommunityIcons name="badminton" size={26} color={colors.biruArena} />
            </View>
            <View style={styles.categoryTextWrap}>
              <Text style={styles.categoryTitle}>Badminton</Text>
              <Text style={styles.categoryCount}>{badmintonCount} lapangan</Text>
            </View>
          </Pressable>
        </View>

        {/* Next Booking */}
        <Text style={styles.sectionTitle}>Booking</Text>
        <View style={styles.sectionGap}>
          {loading ? (
            <SkeletonBlock height={116} />
          ) : nextBooking ? (
            <Pressable
              style={styles.nextBookingCard}
              onPress={() => router.push('/(tabs)/riwayat')}
            >
              <View style={styles.bookingAccent} />
              <View style={styles.bookingBody}>
                <View style={styles.bookingHeader}>
                  <Text style={styles.bookingCourt} numberOfLines={1}>
                    {nextBooking.courts?.nama ?? `Lapangan #${nextBooking.court_id}`}
                  </Text>
                  <StatusBadge status={nextBooking.status} />
                </View>
                <View style={styles.bookingMetaRow}>
                  <Ionicons name="calendar-outline" size={15} color={colors.teksRedup} />
                  <Text style={styles.bookingMeta}>
                    {formatTanggalWIB(nextBooking.mulai)}
                  </Text>
                </View>
                <View style={styles.bookingMetaRow}>
                  <Ionicons name="time-outline" size={15} color={colors.teksRedup} />
                  <Text style={styles.bookingMeta}>
                    {formatJamWIB(nextBooking.mulai)} – {formatJamWIB(nextBooking.selesai)} WIB
                  </Text>
                </View>
                <View style={styles.bookingFooter}>
                  <Text style={styles.bookingPrice}>
                    {formatRupiah(nextBooking.total_harga)}
                  </Text>
                  <Text style={styles.bookingLink}>Lihat riwayat</Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <EmptyState
              icon="calendar-clear-outline"
              title="Belum ada booking"
              description="Belum ada booking. Pilih lapangan untuk mulai."
            />
          )}
        </View>

        {/* Courts */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Lapangan Tersedia</Text>
          <Text style={styles.sectionCount}>{courts.length} arena</Text>
        </View>

        {error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : loading ? (
          <>
            <SkeletonBlock height={184} style={{ marginBottom: spacing.lg }} />
            <SkeletonBlock height={184} />
          </>
        ) : courts.length === 0 ? (
          <EmptyState
            icon="football-outline"
            title="Belum ada lapangan aktif"
            description="Admin belum menambahkan lapangan yang tersedia saat ini."
          />
        ) : (
          courts.map((court) => (
            <CourtCard
              key={court.id}
              court={court}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/jadwal',
                  params: { jenis: court.jenis, courtId: String(court.id) },
                })
              }
            />
          ))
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
  categoryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  categoryCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.md,
    minHeight: 76,
  },
  categoryIconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.button,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  categoryTextWrap: {
    flex: 1,
  },
  categoryTitle: {
    fontFamily: fonts.display,
    fontSize: 21,
    color: colors.dongker,
    lineHeight: 24,
  },
  categoryCount: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksRedup,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.biruArena,
    marginBottom: spacing.md,
  },
  sectionCount: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.teksRedup,
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  nextBookingCard: {
    flexDirection: 'row',
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    overflow: 'hidden',
  },
  bookingAccent: {
    width: 5,
    backgroundColor: colors.biruArena,
  },
  bookingBody: {
    flex: 1,
    padding: spacing.lg,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  bookingCourt: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.dongker,
    flex: 1,
    marginRight: spacing.sm,
  },
  bookingMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  bookingMeta: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.teksSekunder,
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.platinum,
  },
  bookingPrice: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.biruArena,
  },
  bookingLink: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.biruArena,
  },
});
