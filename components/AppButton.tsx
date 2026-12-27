import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '../lib/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'approve';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
  compact = false,
}: AppButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.timing(scale, {
      toValue: value,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  const isDisabled = disabled || loading;

  const textColor =
    variant === 'primary'
      ? colors.dongker
      : variant === 'secondary'
      ? colors.biruArena
      : variant === 'danger'
      ? colors.merah
      : colors.putih;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => !isDisabled && animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        disabled={isDisabled}
        style={[
          styles.base,
          compact && styles.compact,
          variant === 'primary' && styles.primary,
          variant === 'secondary' && styles.secondary,
          variant === 'danger' && styles.danger,
          variant === 'approve' && styles.approve,
          isDisabled && styles.disabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <>
            {icon ? (
              <Ionicons
                name={icon}
                size={18}
                color={textColor}
                style={styles.icon}
              />
            ) : null}
            <Text style={[styles.text, { color: textColor }]}>{title}</Text>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.button,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  compact: {
    height: 48,
    paddingHorizontal: spacing.md,
  },
  primary: {
    backgroundColor: colors.kuningKok,
  },
  secondary: {
    backgroundColor: colors.putih,
    borderWidth: 1.5,
    borderColor: colors.biruArena,
  },
  danger: {
    backgroundColor: colors.putih,
    borderWidth: 1.5,
    borderColor: colors.merah,
  },
  approve: {
    backgroundColor: colors.hijauLapangan,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
  },
});
