import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';

type EmiItemProps = {
  lenderName: string;
  paidInstallments: number;
  totalInstallments: number;
  monthlyAmount: number;
  progress: number;
};

export default function EmiItem({
  lenderName,
  paidInstallments,
  totalInstallments,
  monthlyAmount,
  progress,
}: EmiItemProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <Text style={styles.name}>{lenderName}</Text>
          <Text style={styles.progressText}>
            {paidInstallments} of {totalInstallments} installments paid
          </Text>
        </View>
        <Text style={styles.amount}>{formatCurrency(monthlyAmount)}</Text>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(1, progress)) * 100}%` }]} />
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
    },
    left: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    name: {
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    progressText: {
      color: theme.colors.textSecondary,
      ...theme.typography.caption,
    },
    amount: {
      color: theme.colors.danger,
      ...theme.typography.bodyMedium,
    },
    progressTrack: {
      height: 8,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.divider,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
    },
  });
