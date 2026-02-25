import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../../theme/theme';

type BalanceCardProps = {
  theme: AppTheme;
  totalExpense: number;
  netBalance: number;
  monthChangePct: number;
};

export default function BalanceCard({ theme, totalExpense, netBalance, monthChangePct }: BalanceCardProps) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(10)).current;
  const [displayedBalance, setDisplayedBalance] = useState(0);
  const previousBalanceRef = useRef(0);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    let frameId = 0;
    let startTime = 0;
    const fromValue = previousBalanceRef.current;
    const toValue = netBalance;
    const duration = 700;

    const tick = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const value = fromValue + (toValue - fromValue) * progress;
      setDisplayedBalance(value);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    previousBalanceRef.current = toValue;
    return () => cancelAnimationFrame(frameId);
  }, [netBalance]);

  const balanceTrendLabel = monthChangePct > 0 ? '↑ from last month' : monthChangePct < 0 ? '↓ from last month' : '→ from last month';
  const trendValue = `${Math.abs(monthChangePct).toFixed(1)}%`;
  const animatedCardStyle = useMemo(
    () => ({ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }),
    [fadeAnim, slideAnim]
  );

  return (
    <Animated.View style={[styles.card, animatedCardStyle]}>
      <Text style={styles.overline}>Total Expense This Month</Text>
      <Text style={styles.expenseValue}>₹{totalExpense.toFixed(2)}</Text>

      <View style={styles.netRow}>
        <Text style={styles.netLabel}>Net Balance</Text>
        <Text style={styles.balanceValue}>₹{displayedBalance.toFixed(2)}</Text>
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.trendLabel}>{balanceTrendLabel}</Text>
        <Text style={[styles.trendValue, monthChangePct > 0 ? styles.trendUp : styles.trendDown]}>{trendValue}</Text>
      </View>
    </Animated.View>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.xl,
      marginBottom: theme.spacing.lg,
      ...theme.shadows.subtle,
    },
    overline: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: '500',
      fontFamily: theme.typography.fontFamily.medium,
      marginBottom: 8,
    },
    expenseValue: {
      color: theme.colors.textPrimary,
      fontSize: 20,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
      marginBottom: theme.spacing.lg,
    },
    netRow: {
      marginBottom: theme.spacing.sm,
    },
    netLabel: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: '500',
      fontFamily: theme.typography.fontFamily.medium,
      marginBottom: 4,
    },
    balanceValue: {
      color: theme.colors.textPrimary,
      fontSize: 36,
      fontWeight: '700',
      letterSpacing: -0.6,
      fontFamily: theme.typography.fontFamily.bold,
    },
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: theme.spacing.sm,
    },
    trendLabel: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontFamily: theme.typography.fontFamily.medium,
    },
    trendValue: {
      fontSize: 12,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
    },
    trendUp: {
      color: '#D96C6C',
    },
    trendDown: {
      color: theme.colors.success,
    },
  });
