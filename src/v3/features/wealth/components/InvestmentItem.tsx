import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';

type InvestmentItemProps = {
  name: string;
  type: string;
  currentValue: number;
  gain: number;
};

export default function InvestmentItem({ name, type, currentValue, gain }: InvestmentItemProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const gainColor = gain >= 0 ? theme.colors.success : theme.colors.danger;
  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;
  const gainPrefix = gain > 0 ? '+' : '';

  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.type}>{type}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.currentValue}>{formatCurrency(currentValue)}</Text>
        <Text style={[styles.gain, { color: gainColor }]}>
          {gainPrefix}{formatCurrency(gain)}
        </Text>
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
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    left: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    right: {
      alignItems: 'flex-end',
      gap: theme.spacing.xs,
    },
    name: {
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    type: {
      color: theme.colors.textSecondary,
      ...theme.typography.caption,
    },
    currentValue: {
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    gain: {
      ...theme.typography.captionMedium,
    },
  });
