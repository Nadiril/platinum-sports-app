import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, spacing, touchTarget } from '../lib/theme';

interface ArenaHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  tall?: boolean;
}

export function ArenaHeader({
  title,
  subtitle,
  eyebrow,
  onBack,
  rightAction,
  tall = false,
}: ArenaHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, spacing.lg) + spacing.sm },
        tall && styles.tall,
      ]}
    >
      {/* Subtle geometric court-line motif */}
      <View pointerEvents="none" style={styles.motifLayer}>
        <View style={styles.outerLine} />
        <View style={styles.centerLine} />
        <View style={styles.centerCircle} />
        <View style={styles.cornerArc} />
      </View>

      <View style={styles.contentRow}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={styles.backButton}
            hitSlop={8}
            accessibilityLabel="Kembali"
          >
            <Ionicons name="arrow-back" size={22} color={colors.putih} />
          </Pressable>
        ) : null}

        <View style={styles.textBlock}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={[styles.title, tall && styles.titleTall]} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {rightAction ? <View style={styles.rightSlot}>{rightAction}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.biruArena,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    overflow: 'hidden',
  },
  tall: {
    paddingBottom: spacing.xl,
  },
  motifLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  outerLine: {
    position: 'absolute',
    right: -12,
    top: 10,
    bottom: -14,
    width: 140,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 4,
    transform: [{ skewX: '-12deg' }],
  },
  centerLine: {
    position: 'absolute',
    right: 58,
    top: -10,
    bottom: -10,
    width: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    transform: [{ skewX: '-12deg' }],
  },
  centerCircle: {
    position: 'absolute',
    right: 26,
    top: '28%',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  cornerArc: {
    position: 'absolute',
    left: -30,
    bottom: -34,
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  textBlock: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.kuningKok,
    marginBottom: 2,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 32,
    color: colors.putih,
    letterSpacing: 0.3,
  },
  titleTall: {
    fontSize: 32,
    lineHeight: 36,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
  },
  rightSlot: {
    marginLeft: spacing.sm,
  },
});
