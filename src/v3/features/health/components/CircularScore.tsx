import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../../core/theme/ThemeProvider';

type CircularScoreProps = {
  score: number;
  size: number;
  strokeWidth: number;
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function CircularScore({ score, size, strokeWidth }: CircularScoreProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const animatedValue = useRef(new Animated.Value(0)).current;

  const clampedScore = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: clampedScore,
      duration: 700,
      useNativeDriver: false,
    }).start();
  }, [animatedValue, clampedScore]);

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.divider}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.primary}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      <View style={styles.scoreWrap}>
        <Text style={styles.scoreValue}>{clampedScore}</Text>
        <Text style={styles.scoreLabel}>/100</Text>
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    scoreWrap: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    scoreValue: {
      color: theme.colors.textPrimary,
      ...theme.typography.title,
    },
    scoreLabel: {
      color: theme.colors.textSecondary,
      ...theme.typography.caption,
    },
  });
