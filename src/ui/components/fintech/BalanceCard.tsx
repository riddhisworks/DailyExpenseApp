import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { AppTheme } from '../../theme/theme';

type Props = {
  theme: AppTheme;
  title: string;
  balance: number;
  subtitle?: string;
};

const formatCurrency = (value: number) => `₹${value.toFixed(2)}`;

export default function BalanceCard({ theme, title, balance, subtitle }: Props) {
  const fade = useRef(new Animated.Value(0)).current;
  const countAnim = useRef(new Animated.Value(0)).current;
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, [fade]);

  useEffect(() => {
    countAnim.setValue(0);
    const listener = countAnim.addListener(({ value }) => {
      setDisplayValue(balance * value);
    });

    Animated.timing(countAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: false,
    }).start();

    return () => {
      countAnim.removeListener(listener);
    };
  }, [balance, countAnim]);

  return (
    <Animated.View style={[styles.card, { opacity: fade, backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
      <Text style={[styles.title, { color: theme.colors.textSecondary }]}>{title}</Text>
      <Text style={[styles.balance, theme.typography.largeNumber, { color: theme.colors.textPrimary }]}>
        {formatCurrency(displayValue)}
      </Text>
      {subtitle ? <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{subtitle}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 10,
  },
  balance: {
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '400',
  },
});
