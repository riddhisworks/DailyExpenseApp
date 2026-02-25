import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../../theme/theme';

type CategoryItemProps = {
  theme: AppTheme;
  icon: string;
  category: string;
  amount: number;
  percentage: number;
};

export default function CategoryItem({ theme, icon, category, amount, percentage }: CategoryItemProps) {
  const styles = useMemo(() => createStyles(theme), [theme]);

  const progressStyle =
    percentage >= 90
      ? styles.progress100
      : percentage >= 70
      ? styles.progress80
      : percentage >= 50
      ? styles.progress60
      : percentage >= 30
      ? styles.progress40
      : percentage >= 10
      ? styles.progress20
      : styles.progress10;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.leftRow}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={styles.category}>{category}</Text>
        </View>
        <Text style={styles.amount}>₹{amount.toFixed(2)}</Text>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, progressStyle]} />
      </View>

      <Text style={styles.percentage}>{percentage.toFixed(1)}% of monthly spend</Text>
    </View>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      ...theme.shadows.subtle,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    leftRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    icon: {
      fontSize: 16,
    },
    category: {
      color: theme.colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
      fontFamily: theme.typography.fontFamily.semibold,
    },
    amount: {
      color: theme.colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
    },
    progressTrack: {
      height: 8,
      backgroundColor: '#E7EEEB',
      borderRadius: 999,
      overflow: 'hidden',
      marginBottom: theme.spacing.sm,
    },
    progressFill: {
      height: 8,
      backgroundColor: theme.colors.primary,
      borderRadius: 999,
    },
    progress10: { width: '10%' },
    progress20: { width: '20%' },
    progress40: { width: '40%' },
    progress60: { width: '60%' },
    progress80: { width: '80%' },
    progress100: { width: '100%' },
    percentage: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontFamily: theme.typography.fontFamily.medium,
    },
  });
