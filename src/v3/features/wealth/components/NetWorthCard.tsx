import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';

type NetWorthCardProps = {
  netWorth: number;
  assets: number;
  liabilities: number;
};

export default function NetWorthCard({ netWorth, assets, liabilities }: NetWorthCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const netWorthColor = netWorth >= 0 ? theme.colors.primary : theme.colors.danger;
  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Net Worth</Text>
      <Text style={[styles.netWorthValue, { color: netWorthColor }]}>{formatCurrency(netWorth)}</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Assets</Text>
        <Text style={styles.assetsValue}>{formatCurrency(assets)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Liabilities</Text>
        <Text style={styles.liabilitiesValue}>{formatCurrency(liabilities)}</Text>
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
    title: {
      color: theme.colors.textSecondary,
      ...theme.typography.bodyMedium,
    },
    netWorthValue: {
      ...theme.typography.title,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    label: {
      color: theme.colors.textSecondary,
      ...theme.typography.body,
    },
    assetsValue: {
      color: theme.colors.success,
      ...theme.typography.bodyMedium,
    },
    liabilitiesValue: {
      color: theme.colors.danger,
      ...theme.typography.bodyMedium,
    },
  });
