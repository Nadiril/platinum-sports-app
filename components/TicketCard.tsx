import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '../lib/theme';

interface TicketCardProps {
  courtNama: string;
  jenis: 'futsal' | 'badminton';
  tanggal: string;
  waktu: string;
  durasi: number;
  hargaPerJam: string;
  totalHarga: string;
}

export function TicketCard({
  courtNama,
  jenis,
  tanggal,
  waktu,
  durasi,
  hargaPerJam,
  totalHarga,
}: TicketCardProps) {
  const isFutsal = jenis === 'futsal';

  return (
    <View style={styles.ticket}>
      {/* Top stub */}
      <View style={styles.topBand}>
        <View pointerEvents="none" style={styles.topMotifLine} />
        <View style={styles.topRow}>
          <View
            style={[
              styles.sportBadge,
              { backgroundColor: isFutsal ? colors.hijauLapangan : 'rgba(255,255,255,0.18)' },
            ]}
          >
            {isFutsal ? (
              <Ionicons
                name="football-outline"
                size={13}
                color={colors.putih}
                style={{ marginRight: 4 }}
              />
            ) : (
              <MaterialCommunityIcons
                name="badminton"
                size={14}
                color={colors.putih}
                style={{ marginRight: 4 }}
              />
            )}
            <Text style={styles.sportText}>{isFutsal ? 'FUTSAL' : 'BADMINTON'}</Text>
          </View>
          <Text style={styles.ticketCode}>PLATINUM PASS</Text>
        </View>
        <Text style={styles.courtName}>{courtNama}</Text>
      </View>

      {/* Middle schedule details */}
      <View style={styles.body}>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>TANGGAL</Text>
            <Text style={styles.metaValue}>{tanggal}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>WAKTU (WIB)</Text>
            <Text style={styles.metaValue}>{waktu}</Text>
          </View>
        </View>
        <View style={styles.metaRowInline}>
          <Ionicons name="hourglass-outline" size={16} color={colors.biruArena} />
          <Text style={styles.durationText}>Durasi main: {durasi} jam</Text>
        </View>
      </View>

      {/* Perforated divider */}
      <View style={styles.perforationRow}>
        <View style={[styles.notch, styles.notchLeft]} />
        <View style={styles.dashedLine} />
        <View style={[styles.notch, styles.notchRight]} />
      </View>

      {/* Bottom price stub */}
      <View style={styles.bottomStub}>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Harga per jam</Text>
          <Text style={styles.priceSub}>{hargaPerJam}</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Durasi</Text>
          <Text style={styles.priceSub}>{durasi} jam</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>TOTAL BAYAR</Text>
          <Text style={styles.totalValue}>{totalHarga}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: {
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    overflow: 'hidden',
  },
  topBand: {
    backgroundColor: colors.biruArena,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  topMotifLine: {
    position: 'absolute',
    right: -10,
    top: -10,
    bottom: -10,
    width: 110,
    borderLeftWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.14)',
    transform: [{ skewX: '-16deg' }],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sportBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sportText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.putih,
  },
  ticketCode: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.kuningKok,
  },
  courtName: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 34,
    color: colors.putih,
  },
  body: {
    padding: spacing.lg,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.teksRedup,
    marginBottom: 4,
  },
  metaValue: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.dongker,
  },
  metaRowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.latarBiruMuda,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.button,
  },
  durationText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.biruArena,
  },
  perforationRow: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.putih,
  },
  notch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.platinum,
    borderWidth: 1,
    borderColor: colors.perak,
  },
  notchLeft: {
    marginLeft: -12,
  },
  notchRight: {
    marginRight: -12,
  },
  dashedLine: {
    flex: 1,
    height: 1,
    borderWidth: 1,
    borderColor: colors.perak,
    borderStyle: 'dashed',
    marginHorizontal: spacing.sm,
  },
  bottomStub: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  priceLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.teksSekunder,
  },
  priceSub: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.dongker,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.platinum,
  },
  totalLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    letterSpacing: 0.8,
    color: colors.dongker,
  },
  totalValue: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.biruArena,
  },
});
