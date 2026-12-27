import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import {
  buildIsoWIB,
  Court,
  formatRupiah,
  getHourWIB,
  getUpcomingDates,
  JAM_BUKA,
  JAM_TUTUP,
  JenisLapangan,
} from '../../lib/types';
import { ArenaHeader } from '../../components/ArenaHeader';
import { AppButton } from '../../components/AppButton';
import { SlotButton } from '../../components/SlotButton';
import { EmptyState, ErrorState, SkeletonBlock } from '../../components/StateViews';
import { colors, fonts, radius, spacing, touchTarget } from '../../lib/theme';

const HOURS = Array.from({ length: JAM_TUTUP - JAM_BUKA }, (_, i) => JAM_BUKA + i);

export default function JadwalScreen() {
  const params = useLocalSearchParams<{ jenis?: string; courtId?: string }>();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const slotWidth = Math.floor((screenWidth - spacing.lg * 2 - spacing.sm * 2) / 3);
  const dates = useMemo(() => getUpcomingDates(7), []);

  const [jenis, setJenis] = useState<JenisLapangan>(
    params.jenis === 'badminton' ? 'badminton' : 'futsal'
  );
  const [courts, setCourts] = useState<Court[]>([]);
  const [selectedCourtId, setSelectedCourtId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(dates[0].key);
  const [bookedHours, setBookedHours] = useState<number[]>([]);
  const [selectedHours, setSelectedHours] = useState<number[]>([]);
  const [loadingCourts, setLoadingCourts] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.jenis === 'futsal' || params.jenis === 'badminton') {
      setJenis(params.jenis);
    }
  }, [params.jenis]);

  const loadCourts = useCallback(async () => {
    setLoadingCourts(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('courts')
      .select('*')
      .eq('jenis', jenis)
      .eq('aktif', true)
      .order('id');

    if (fetchError) {
      setError('Jadwal gagal dimuat. Periksa koneksi, lalu coba lagi.');
      setCourts([]);
      setSelectedCourtId(null);
    } else {
      const list = (data ?? []) as Court[];
      setCourts(list);
      const paramId = params.courtId ? Number(params.courtId) : null;
      const found = paramId ? list.find((c) => c.id === paramId) : undefined;
      setSelectedCourtId(found?.id ?? list[0]?.id ?? null);
    }
    setLoadingCourts(false);
  }, [jenis, params.courtId]);

  useEffect(() => {
    setSelectedHours([]);
    void loadCourts();
  }, [loadCourts]);

  const loadSlots = useCallback(async () => {
    if (!selectedCourtId) {
      setBookedHours([]);
      return;
    }
    setLoadingSlots(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc('jadwal_terisi', {
      p_court: selectedCourtId,
      p_tanggal: selectedDate,
    });

    if (rpcError) {
      setError('Jadwal gagal dimuat. Periksa koneksi, lalu coba lagi.');
      setBookedHours([]);
    } else {
      const hours: number[] = [];
      for (const row of (data ?? []) as { mulai: string; selesai: string }[]) {
        const startH = getHourWIB(row.mulai);
        const endH = getHourWIB(row.selesai);
        const effectiveEnd = endH <= startH ? JAM_TUTUP : endH;
        for (let h = startH; h < effectiveEnd; h++) {
          hours.push(h);
        }
      }
      setBookedHours(hours);
    }
    setLoadingSlots(false);
  }, [selectedCourtId, selectedDate]);

  useEffect(() => {
    setSelectedHours([]);
    void loadSlots();
  }, [loadSlots]);

  useFocusEffect(
    useCallback(() => {
      if (selectedCourtId) {
        void loadSlots();
      }
    }, [selectedCourtId, loadSlots])
  );

  const selectedCourt = courts.find((c) => c.id === selectedCourtId) ?? null;

  const isHourBooked = (hour: number) => bookedHours.includes(hour);
  const isHourPast = (hour: number) =>
    new Date(buildIsoWIB(selectedDate, hour)).getTime() <= Date.now();
  const isHourDisabled = (hour: number) => isHourBooked(hour) || isHourPast(hour);

  const toggleHour = (hour: number) => {
    if (isHourDisabled(hour)) return;
    setSelectedHours((prev) => {
      if (prev.includes(hour)) {
        return prev.filter((h) => h !== hour);
      }
      return [...prev, hour].sort((a, b) => a - b);
    });
  };

  const isConsecutive = useMemo(() => {
    if (selectedHours.length <= 1) return true;
    for (let i = 1; i < selectedHours.length; i++) {
      if (selectedHours[i] !== selectedHours[i - 1] + 1) return false;
    }
    return true;
  }, [selectedHours]);

  const totalHarga = selectedCourt ? selectedCourt.harga_per_jam * selectedHours.length : 0;

  const handleContinue = () => {
    if (!selectedCourt || selectedHours.length === 0 || !isConsecutive) return;
    const startHour = selectedHours[0];
    const endHour = selectedHours[selectedHours.length - 1] + 1;
    router.push({
      pathname: '/konfirmasi',
      params: {
        courtId: String(selectedCourt.id),
        courtNama: selectedCourt.nama,
        courtJenis: selectedCourt.jenis,
        hargaPerJam: String(selectedCourt.harga_per_jam),
        tanggal: selectedDate,
        jamMulai: String(startHour),
        jamSelesai: String(endHour),
      },
    });
  };

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="PILIH WAKTU MAIN"
        title="Jadwal Lapangan"
        subtitle={
          selectedCourt
            ? `${selectedCourt.nama} • ${formatRupiah(selectedCourt.harga_per_jam)}/jam`
            : 'Jam operasional 08.00 – 22.00 WIB'
        }
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Sport segment */}
        <View style={styles.segmentRow}>
          <Pressable
            style={[styles.segmentBtn, jenis === 'futsal' && styles.segmentActive]}
            onPress={() => setJenis('futsal')}
          >
            <Ionicons
              name="football-outline"
              size={16}
              color={jenis === 'futsal' ? colors.putih : colors.dongker}
            />
            <Text style={[styles.segmentText, jenis === 'futsal' && styles.segmentTextActive]}>
              Futsal
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segmentBtn, jenis === 'badminton' && styles.segmentActive]}
            onPress={() => setJenis('badminton')}
          >
            <MaterialCommunityIcons
              name="badminton"
              size={17}
              color={jenis === 'badminton' ? colors.putih : colors.dongker}
            />
            <Text style={[styles.segmentText, jenis === 'badminton' && styles.segmentTextActive]}>
              Badminton
            </Text>
          </Pressable>
        </View>

        {/* Court chips */}
        <Text style={styles.sectionTitle}>Pilih Lapangan</Text>
        {loadingCourts ? (
          <View style={styles.skeletonRow}>
            <SkeletonBlock height={68} width={160} />
            <SkeletonBlock height={68} width={160} />
          </View>
        ) : courts.length === 0 ? (
          <View style={styles.mb}>
            <EmptyState
              icon="football-outline"
              title={`Belum ada lapangan ${jenis}`}
              description="Coba pilih jenis olahraga lain."
            />
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
            {courts.map((court) => {
              const active = court.id === selectedCourtId;
              return (
                <Pressable
                  key={court.id}
                  style={[styles.courtChip, active && styles.courtChipActive]}
                  onPress={() => setSelectedCourtId(court.id)}
                >
                  <Text style={[styles.courtChipTitle, active && styles.courtChipTextActive]}>
                    {court.nama}
                  </Text>
                  <Text style={[styles.courtChipPrice, active && styles.courtChipPriceActive]}>
                    {formatRupiah(court.harga_per_jam)} / jam
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Date strip */}
        <Text style={styles.sectionTitle}>Pilih Tanggal</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
          {dates.map((d) => {
            const active = d.key === selectedDate;
            return (
              <Pressable
                key={d.key}
                style={[styles.dateChip, active && styles.dateChipActive]}
                onPress={() => setSelectedDate(d.key)}
              >
                <Text style={[styles.dateDay, active && styles.dateDayActive]}>
                  {d.dayLabel.toUpperCase()}
                </Text>
                <Text style={[styles.dateNum, active && styles.dateNumActive]}>
                  {d.dateLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Slot grid */}
        <View style={styles.slotHeaderRow}>
          <Text style={styles.sectionTitle}>Pilih Jam (WIB)</Text>
          {selectedHours.length > 0 && isConsecutive ? (
            <Text style={styles.pickedRange}>
              {String(selectedHours[0]).padStart(2, '0')}.00 –{' '}
              {String(selectedHours[selectedHours.length - 1] + 1).padStart(2, '0')}.00
            </Text>
          ) : null}
        </View>

        {error ? (
          <ErrorState message={error} onRetry={loadSlots} />
        ) : loadingSlots ? (
          <View style={styles.slotGrid}>
            {HOURS.map((h) => (
              <SkeletonBlock
                key={h}
                height={60}
                width={slotWidth}
                borderRadius={radius.slot}
              />
            ))}
          </View>
        ) : (
          <View style={styles.slotGrid}>
            {HOURS.map((hour) => {
              const booked = isHourBooked(hour);
              const past = isHourPast(hour);
              const selected = selectedHours.includes(hour);
              const statusText = booked
                ? 'Terisi'
                : past
                ? 'Lewat'
                : selected
                ? 'Dipilih'
                : 'Kosong';

              return (
                <SlotButton
                  key={hour}
                  label={`${String(hour).padStart(2, '0')}.00`}
                  disabled={booked || past}
                  selected={selected}
                  statusText={statusText}
                  width={slotWidth}
                  onPress={() => toggleHour(hour)}
                />
              );
            })}
          </View>
        )}

        {!isConsecutive ? (
          <View style={styles.warnBox}>
            <Ionicons name="warning-outline" size={16} color={colors.merah} />
            <Text style={styles.warnText}>
              Pilih jam yang berurutan untuk satu booking.
            </Text>
          </View>
        ) : null}

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.legendEmpty]} />
            <Text style={styles.legendText}>Kosong</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.biruArena }]} />
            <Text style={styles.legendText}>Dipilih</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.perak }]} />
            <Text style={styles.legendText}>Terisi / Lewat</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky bottom bar */}
      <View style={styles.footerBar}>
        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>
              {selectedHours.length > 0
                ? `${selectedHours.length} jam dipilih`
                : 'Belum ada jam dipilih'}
            </Text>
            <Text style={styles.totalValue}>{formatRupiah(totalHarga)}</Text>
          </View>
          <AppButton
            title="Lanjutkan"
            onPress={handleContinue}
            disabled={!selectedCourt || selectedHours.length === 0 || !isConsecutive}
            icon="arrow-forward-outline"
            style={styles.continueBtn}
          />
        </View>
      </View>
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
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: colors.putih,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: 4,
    marginBottom: spacing.xl,
  },
  segmentBtn: {
    flex: 1,
    height: touchTarget,
    borderRadius: 6,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: colors.biruArena,
  },
  segmentText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.dongker,
  },
  segmentTextActive: {
    color: colors.putih,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.biruArena,
    marginBottom: spacing.sm,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  hScroll: {
    marginBottom: spacing.xl,
  },
  mb: {
    marginBottom: spacing.xl,
  },
  courtChip: {
    backgroundColor: colors.putih,
    borderWidth: 1,
    borderColor: colors.perak,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginRight: spacing.sm,
    minWidth: 164,
    minHeight: 68,
    justifyContent: 'center',
  },
  courtChipActive: {
    backgroundColor: colors.biruArena,
    borderColor: colors.biruArena,
  },
  courtChipTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.dongker,
  },
  courtChipPrice: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksRedup,
    marginTop: 2,
  },
  courtChipTextActive: {
    color: colors.putih,
  },
  courtChipPriceActive: {
    color: colors.kuningKok,
  },
  dateChip: {
    backgroundColor: colors.putih,
    borderWidth: 1,
    borderColor: colors.perak,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 78,
    minHeight: 62,
  },
  dateChipActive: {
    backgroundColor: colors.biruArena,
    borderColor: colors.biruArena,
  },
  dateDay: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: colors.teksRedup,
  },
  dateDayActive: {
    color: colors.kuningKok,
  },
  dateNum: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.dongker,
    marginTop: 2,
  },
  dateNumActive: {
    color: colors.putih,
  },
  slotHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.xs,
  },
  pickedRange: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.biruArena,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  warnBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.latarError,
    borderWidth: 1,
    borderColor: colors.merah,
    borderRadius: radius.button,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  warnText: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.merah,
    fontSize: 14,
  },
  legendRow: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
  },
  legendEmpty: {
    backgroundColor: colors.putih,
    borderWidth: 1,
    borderColor: colors.perak,
  },
  legendText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksSekunder,
  },
  footerBar: {
    backgroundColor: colors.putih,
    borderTopWidth: 1,
    borderTopColor: colors.perak,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  totalLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksRedup,
  },
  totalValue: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.dongker,
    lineHeight: 30,
  },
  continueBtn: {
    minWidth: 164,
  },
});
