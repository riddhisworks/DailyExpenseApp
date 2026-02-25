import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

export default function SplashScreen() {
  const { isCompactAndroid } = useCompactLayout();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
}, [fadeAnim, scaleAnim, slideAnim]);

return (
  <View style={styles.container}>
    <Animated.View
      style={[
        styles.iconContainer,
        isCompactAndroid && styles.iconContainerCompact,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <Text style={[styles.icon, isCompactAndroid && styles.iconCompact]}>💰</Text>
    </Animated.View>
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
        <Text style={[styles.title, isCompactAndroid && styles.titleCompact]}>Spendary</Text>
        <Text style={[styles.subtitle, isCompactAndroid && styles.subtitleCompact]}>Track expenses, stay smart</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 30,
  },
  iconContainerCompact: { marginBottom: 20 },
  icon: {
    fontSize: 100,
  },
  iconCompact: { fontSize: 84 },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 1,
  },
  titleCompact: { fontSize: 34, marginBottom: 6 },
  subtitle: {
    fontSize: 16,
    color: '#E8F4FF',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitleCompact: { fontSize: 14 },
});
