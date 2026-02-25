import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { AppTheme } from '../../theme/theme';

type Props = {
  label: string;
  onPress: () => void;
  theme: AppTheme;
  style?: ViewStyle;
};

export default function PrimaryButton({ label, onPress, theme, style }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shadowAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const animatedShadow = {
    shadowOpacity: shadowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [theme.shadows.subtle.shadowOpacity, theme.shadows.pressed.shadowOpacity],
    }),
    elevation: shadowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [theme.shadows.subtle.elevation, theme.shadows.pressed.elevation],
    }),
  };

  return (
    <Animated.View
      style={[
        styles.button,
        {
          backgroundColor: theme.colors.primary,
          borderRadius: theme.radius.pill,
          shadowColor: theme.shadows.subtle.shadowColor,
          shadowOffset: theme.shadows.subtle.shadowOffset,
          shadowRadius: theme.shadows.subtle.shadowRadius,
          transform: [{ scale: scaleAnim }],
        },
        animatedShadow,
        style,
      ]}
    >
      <Pressable
        style={({ pressed }) => [
          styles.pressArea,
          pressed && { backgroundColor: theme.colors.primaryDark, borderRadius: theme.radius.pill },
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    overflow: 'hidden',
  },
  pressArea: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
