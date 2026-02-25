import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { AppTheme } from '../../theme/theme';

type Props = {
  label: string;
  onPress: () => void;
  theme: AppTheme;
  style?: ViewStyle;
};

export default function SecondaryButton({ label, onPress, theme, style }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 80,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.button,
        {
          backgroundColor: theme.colors.primaryLight,
          borderRadius: theme.radius.pill,
          transform: [{ scale: scaleAnim }],
        },
        style,
      ]}
    >
      <Pressable
        style={({ pressed }) => [
          styles.pressArea,
          pressed && { opacity: 0.9, borderRadius: theme.radius.pill },
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    overflow: 'hidden',
  },
  pressArea: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});
