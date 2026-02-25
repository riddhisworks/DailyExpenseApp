import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { AppTheme } from '../../theme/theme';

type Props = {
  theme: AppTheme;
  onPress: () => void;
};

export default function VoiceFloatingButton({ theme, onPress }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const pressOut = () => {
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
        styles.fab,
        {
          backgroundColor: theme.colors.primary,
          borderRadius: theme.radius.full,
          transform: [{ scale: scaleAnim }],
          shadowColor: theme.shadows.subtle.shadowColor,
          shadowOffset: theme.shadows.subtle.shadowOffset,
          shadowOpacity: theme.shadows.pressed.shadowOpacity,
          shadowRadius: theme.shadows.pressed.shadowRadius,
          elevation: theme.shadows.pressed.elevation,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={({ pressed }) => [styles.pressArea, pressed && { backgroundColor: theme.colors.primaryDark, borderRadius: theme.radius.full }]}
      >
        <Text style={styles.icon}>🎙️</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fab: {
    width: 62,
    height: 62,
    overflow: 'hidden',
  },
  pressArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
  },
});
