import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, radius } from '../lib/theme';

interface SlotButtonProps {
  label: string;
  selected: boolean;
  disabled: boolean;
  statusText?: string;
  width?: number;
  onPress: () => void;
}

export function SlotButton({
  label,
  selected,
  disabled,
  statusText,
  width,
  onPress,
}: SlotButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    Animated.timing(scale, {
      toValue,
      duration: 160,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.wrap,
        width ? { width } : undefined,
        { transform: [{ scale }] },
      ]}
    >
      <Pressable
        onPress={() => {
          if (disabled) return;
          Animated.sequence([
            Animated.timing(scale, { toValue: 0.94, duration: 90, useNativeDriver: true }),
            Animated.timing(scale, { toValue: 1, duration: 110, useNativeDriver: true }),
          ]).start();
          onPress();
        }}
        onPressIn={() => !disabled && animate(0.95)}
        onPressOut={() => animate(1)}
        disabled={disabled}
        style={[
          styles.slot,
          disabled && styles.slotDisabled,
          selected && styles.slotSelected,
        ]}
      >
        <Text
          style={[
            styles.text,
            disabled && styles.textDisabled,
            selected && styles.textSelected,
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.statusLabel,
            disabled && styles.statusDisabled,
            selected && styles.statusSelected,
          ]}
        >
          {statusText ?? (disabled ? 'Terisi' : selected ? 'Dipilih' : 'Kosong')}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '31.2%',
  },
  slot: {
    height: 60,
    borderRadius: radius.slot,
    backgroundColor: colors.putih,
    borderWidth: 1,
    borderColor: colors.perak,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotSelected: {
    backgroundColor: colors.biruArena,
    borderColor: colors.biruArena,
  },
  slotDisabled: {
    backgroundColor: colors.perak,
    borderColor: colors.perak,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.dongker,
  },
  textSelected: {
    color: colors.putih,
  },
  textDisabled: {
    color: colors.teksSekunder,
  },
  statusLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.teksRedup,
    marginTop: 1,
  },
  statusSelected: {
    color: colors.kuningKok,
  },
  statusDisabled: {
    color: colors.teksSekunder,
  },
});
