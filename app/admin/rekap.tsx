import React, { useCallback, useMemo, useState } from 'react';
import {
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
  formatRupiah,
  formatTanggalWIB,
  getDateKeyWIB,
} from '../../lib/types';
import { ArenaHeader } from '../../components/ArenaHeader';
import { EmptyState, SkeletonBlock } from '../../components/StateViews';
import { colors, fonts, radius, spacing } from '../../lib/theme';

interface DailySummary {
  dateKey: string;
  sampleIso: string;
  count: number;
  revenue: number;
}

type RangeFilter = 'semua' | 'hari_ini' | '7_hari' | '30_hari';

export default function AdminRekapScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [range, setRange] = useState<RangeFilter>('semua');

  const loadData = useCallback(async () => {
    const { data } = await supabase
      .from('bookings')
      .select('id, court_id, user_id, mulai, selesai, total_harga, status')
      .eq('status', 'disetujui')
      .order('mulai', { ascending: false });

    setBookings((data ?? []) as Booking[]);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const filteredBookings = useMemo(() => {
    if (range === 'semua') return bookings;
    const now = new Date();
    const todayKey = getDateKeyWIB(now);
    const days = range === 'hari_ini' ? 0 : range === '7_hari' ? 7 : 30;
    const cutoffMs = now.getTime() - days * 24 * 60 * 60 * 1000;

    return bookings.filter((b) => {
      const key = getDateKeyWIB(new Date(b.mulai));
      if (range === 'hari_ini') return key === todayKey;
      return new Date(b.mulai).getTime() >= cutoffMs;
    });
  }, [bookings, range]);

  const summaries = useMemo<DailySummary[]>(() => {
    const map = new Map<string, DailySummary>();
    for (const b of filteredBookings) {
      const key = getDateKeyWIB(new Date(b.mulai));
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        existing.revenue += b.total_harga;
      } else {
        map.set(key, {
          dateKey: key,
          sampleIso: b.mulai,
          count: 1,
          revenue: b.total_harga,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [filteredBookings]);

  const totalRevenue = summaries.reduce((acc, s) => acc + s.revenue, 0);
  const totalCount = summaries.reduce((acc, s) => acc + s.count, 0);

  const filterOptions: { key: RangeFilter; label: string }[] = [
    { key: 'semua', label: 'Semua' },
    { key: 'hari_ini', label: 'Hari ini' },
    { key: '7_hari', label: '7 hari' },
    { key: '30_hari', label: '30 hari' },
  ];

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="RINGKASAN USAHA"
        title="Rekap Pendapatan"
        subtitle="Pantau performa booking yang sudah disetujui."
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadData();
            }}
            colors={[colors.biruArena]}
          />
        }
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {filterOptions.map((opt) => {
            const active = range === opt.key;
            return (
              <Pressable
                key={opt.key}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setRange(opt.key)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryIconWrap}>
              <Ionicons name="checkmark-done-outline" size={20} color={colors.biruArena} />
            </View>
            <Text style={styles.summaryLabel}>Booking Disetujui</Text>
            <Text
              style={styles.summaryValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {totalCount}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconWrap, { backgroundColor: colors.latarSukses }]}>
              <Ionicons name="cash-outline" size={20} color={colors.hijauLapangan} />
            </View>
            <Text style={styles.summaryLabel}>Total Pendapatan</Text>
            <Text
              style={[styles.summaryValue, { color: colors.hijauLapangan }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.65}
            >
              {formatRupiah(totalRevenue)}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Rincian per Tanggal</Text>

        {loading ? (
          <>
            <SkeletonBlock height={76} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={76} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={76} />
          </>
        ) : summaries.length === 0 ? (
          <EmptyState
            icon="bar-chart-outline"
            title="Belum ada data rekap"
            description="Tidak ada booking disetujui pada rentang tanggal ini."
          />
        ) : (
          summaries.map((item) => (
            <View key={item.dateKey} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.dateBlock}>
                  <Text style={styles.dateText}>{formatTanggalWIB(item.sampleIso)}</Text>
                  <Text style={styles.countText}>{item.count} booking disetujui</Text>
                </View>
                <Text style={styles.revenueText}>{formatRupiah(item.revenue)}</Text>
              </View>
            </View>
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
  filterScroll: {
    marginBottom: spacing.lg,
  },
  filterChip: {
    backgroundColor: colors.putih,
    borderWidth: 1,
    borderColor: colors.perak,
    borderRadius: radius.button,
    paddingHorizontal: spacing.lg,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.biruArena,
    borderColor: colors.biruArena,
  },
  filterText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.dongker,
  },
  filterTextActive: {
    color: colors.putih,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.lg,
  },
  summaryIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.latarBiruMuda,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksRedup,
    marginBottom: 4,
  },
  summaryValue: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.biruArena,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.biruArena,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateBlock: {
    flex: 1,
    marginRight: spacing.md,
  },
  dateText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.dongker,
    marginBottom: 2,
  },
  countText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksRedup,
  },
  revenueText: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.hijauLapangan,
  },
});
