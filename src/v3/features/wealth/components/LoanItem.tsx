import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';

type LoanItemProps = {
  borrowerName: string;
  principal: number;
  issueDate: string;
  expectedReturnDate: string;
  overdue: boolean;
};

export default function LoanItem({
  borrowerName,
  principal,
  issueDate,
  expectedReturnDate,
  overdue,
}: LoanItemProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Text style={styles.name}>{borrowerName}</Text>
          <Text style={styles.meta}>Issue date: {issueDate}</Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.principal}>{formatCurrency(principal)}</Text>
          <Text style={styles.meta}>Expected: {expectedReturnDate}</Text>
          {overdue ? (
            <View style={styles.overdueBadge}>
              <Text style={styles.overdueText}>Overdue</Text>
            </View>
          ) : null}
        </View>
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
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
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
    principal: {
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    meta: {
      color: theme.colors.textSecondary,
      ...theme.typography.caption,
    },
    overdueBadge: {
      backgroundColor: theme.colors.dangerLight,
      borderColor: theme.colors.danger,
      borderWidth: 1,
      borderRadius: theme.radius.full,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    overdueText: {
      color: theme.colors.danger,
      ...theme.typography.captionMedium,
    },
  });
