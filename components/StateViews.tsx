import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '../lib/theme';
import { AppButton } from './AppButton';

interface SkeletonBlockProps {
  height: number;
  width?: ViewStyle['width'];
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonBlock({
  height,
  width = '100%',
  borderRadius = radius.card,
  style,
}: SkeletonBlockProps) {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 650,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { height, width, borderRadius, backgroundColor: colors.skeleton, opacity },
        style,
      ]}
    />
  );
}

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={28} color={colors.biruArena} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {description ? <Text style={styles.emptyDesc}>{description}</Text> : null}
    </View>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <View style={styles.errorCard}>
      <View style={styles.errorRow}>
        <Ionicons name="alert-circle-outline" size={22} color={colors.merah} />
        <Text style={styles.errorText}>{message}</Text>
      </View>
      <AppButton
        title="Coba lagi"
        variant="secondary"
        compact
        onPress={onRetry}
        icon="refresh-outline"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.xl,
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.latarBiruMuda,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.dongker,
    textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.teksRedup,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  errorCard: {
    backgroundColor: colors.latarError,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.merah,
    padding: spacing.lg,
    gap: spacing.md,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.merah,
  },
});
