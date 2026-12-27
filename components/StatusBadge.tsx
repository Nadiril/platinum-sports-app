import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookingStatus } from '../lib/types';
import { colors, fonts, spacing } from '../lib/theme';

interface StatusBadgeProps {
  status: BookingStatus;
}

const CONFIG: Record<
  BookingStatus,
  { label: string; bg: string; text: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  menunggu: {
    label: 'Menunggu',
    bg: colors.kuningKok,
    text: colors.dongker,
    icon: 'time-outline',
  },
  disetujui: {
    label: 'Disetujui',
    bg: colors.hijauLapangan,
    text: colors.putih,
    icon: 'checkmark-circle-outline',
  },
  ditolak: {
    label: 'Ditolak',
    bg: colors.merah,
    text: colors.putih,
    icon: 'close-circle-outline',
  },
  dibatalkan: {
    label: 'Dibatalkan',
    bg: colors.perak,
    text: colors.dongker,
    icon: 'ban-outline',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const item = CONFIG[status];
  return (
    <View style={[styles.badge, { backgroundColor: item.bg }]}>
      <Ionicons name={item.icon} size={13} color={item.text} style={styles.icon} />
      <Text style={[styles.text, { color: item.text }]}>{item.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: 6,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    letterSpacing: 0.2,
  },
});
