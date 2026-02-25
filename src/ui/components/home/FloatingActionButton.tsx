import React, { useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { AppTheme } from '../../theme/theme';

type FloatingActionButtonProps = {
  theme: AppTheme;
  onPress: () => void;
  compact?: boolean;
};

export default function FloatingActionButton({ theme, onPress, compact = false }: FloatingActionButtonProps) {
  const styles = useMemo(() => createStyles(theme), [theme]);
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
      tension: 55,
      useNativeDriver: true,
    }).start();
  };

  const animatedContainerStyle = useMemo(() => ({ transform: [{ scale: scaleAnim }] }), [scaleAnim]);

  return (
    <Animated.View style={[styles.container, compact ? styles.containerCompact : styles.containerRegular, animatedContainerStyle]}>
      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        accessibilityLabel="Add transaction"
      >
        <Text style={styles.text}>＋</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      right: 24,
    },
    containerRegular: { bottom: 90 },
    containerCompact: { bottom: 78 },
    button: {
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.shadows.pressed,
    },
    text: {
      color: '#FFFFFF',
      fontSize: 32,
      lineHeight: 34,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
      marginTop: -1,
    },
  });
