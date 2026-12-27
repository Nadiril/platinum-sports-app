import React, { useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Court, formatRupiah } from '../lib/types';
import { colors, fonts, radius, spacing } from '../lib/theme';

interface CourtCardProps {
  court: Court;
  onPress: () => void;
}

export function CourtCard({ court, onPress }: CourtCardProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const isFutsal = court.jenis === 'futsal';

  const animateTo = (val: number) => {
    Animated.timing(scale, {
      toValue: val,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateTo(0.98)}
        onPressOut={() => animateTo(1)}
        style={styles.card}
      >
        {court.foto_url ? (
          <Image source={{ uri: court.foto_url }} style={styles.image} resizeMode="cover" />
        ) : (
          <View
            style={[
              styles.placeholder,
              { backgroundColor: isFutsal ? '#134E34' : '#102A70' },
            ]}
          >
            {/* Court line motif on placeholder */}
            <View pointerEvents="none" style={styles.lineOuter} />
            <View pointerEvents="none" style={styles.lineCenter} />
            <View pointerEvents="none" style={styles.lineCircle} />
            {isFutsal ? (
              <Ionicons
                name="football-outline"
                size={44}
                color="rgba(255,255,255,0.45)"
              />
            ) : (
              <MaterialCommunityIcons
                name="badminton"
                size={48}
                color="rgba(255,255,255,0.45)"
              />
            )}
          </View>
        )}

        <LinearGradient
          colors={['rgba(14,22,48,0.05)', 'rgba(14,22,48,0.35)', 'rgba(14,22,48,0.92)']}
          locations={[0, 0.45, 1]}
          style={styles.gradient}
        />

        <View style={styles.topRow}>
          <View
            style={[
              styles.sportPill,
              { backgroundColor: isFutsal ? colors.hijauLapangan : colors.biruArena },
            ]}
          >
            {isFutsal ? (
              <Ionicons
                name="football-outline"
                size={12}
                color={colors.putih}
                style={{ marginRight: 4 }}
              />
            ) : (
              <MaterialCommunityIcons
                name="badminton"
                size={13}
                color={colors.putih}
                style={{ marginRight: 4 }}
              />
            )}
            <Text style={styles.sportText}>{isFutsal ? 'FUTSAL' : 'BADMINTON'}</Text>
          </View>
        </View>

        <View style={styles.bottomContent}>
          <View style={styles.infoBlock}>
            <Text style={styles.name} numberOfLines={1}>
              {court.nama}
            </Text>
            <Text style={styles.price}>
              {formatRupiah(court.harga_per_jam)}
              <Text style={styles.priceUnit}> / jam</Text>
            </Text>
          </View>
          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={18} color={colors.putih} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  card: {
    height: 184,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    overflow: 'hidden',
    backgroundColor: colors.dongker,
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  placeholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lineOuter: {
    position: 'absolute',
    left: 20,
    right: 20,
    top: 16,
    bottom: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 4,
  },
  lineCenter: {
    position: 'absolute',
    top: 16,
    bottom: 16,
    width: 1.5,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  lineCircle: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topRow: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: 6,
  },
  sportText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.putih,
  },
  bottomContent: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  infoBlock: {
    flex: 1,
    marginRight: spacing.md,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
    color: colors.putih,
    marginBottom: 2,
  },
  price: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.kuningKok,
  },
  priceUnit: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
  },
  arrowCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
