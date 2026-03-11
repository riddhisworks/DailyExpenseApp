import React, { useMemo } from 'react';
import {
  ActionSheetIOS,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ScreenContainer from '../../../components/ScreenContainer';
import { useTheme } from '../../../core/theme/ThemeProvider';
import { useFinanceStore } from '../../../state/useFinanceStore';
import type { FixedCommitment, FlexibleSpendingEntry } from '../../../domain/models/financial';

export default function SpendingScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const commitments = useFinanceStore((state) => state.commitments);
  const flexibleSpendings = useFinanceStore((state) => state.flexibleSpendings);

  const monthYear = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [],
  );

  const fixedTotal = useMemo(
    () => commitments.reduce((sum, item) => sum + (item.amount || 0), 0),
    [commitments],
  );
  const flexTotal = useMemo(
    () => flexibleSpendings.reduce((sum, item) => sum + (item.amount || 0), 0),
    [flexibleSpendings],
  );
  const totalSpent = fixedTotal + flexTotal;

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
  const formatShortDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const getCommitmentName = (item: FixedCommitment) => {
    const withName = item as FixedCommitment & { name?: string };
    return withName.name || item.category;
  };

  const getDueDay = (item: FixedCommitment) => {
    const withDueDay = item as FixedCommitment & { dueDay?: number };
    if (typeof withDueDay.dueDay === 'number') {
      return withDueDay.dueDay;
    }
    const date = new Date(item.date);
    return Number.isNaN(date.getTime()) ? 1 : date.getDate();
  };

  const onFabPress = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Add Fixed Commitment', 'Add Flexible Spending'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            console.log('Add Fixed Commitment');
          }
          if (buttonIndex === 2) {
            console.log('Add Flexible Spending');
          }
        },
      );
      return;
    }

    Alert.alert('Add Spending', 'Choose an option', [
      {
        text: 'Add Fixed Commitment',
        onPress: () => console.log('Add Fixed Commitment'),
      },
      {
        text: 'Add Flexible Spending',
        onPress: () => console.log('Add Flexible Spending'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Spending</Text>
            <Text style={styles.monthText}>{monthYear}</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Fixed Commitments</Text>
              <Text style={styles.summaryValueDanger}>{formatCurrency(fixedTotal)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Flexible Spending</Text>
              <Text style={styles.summaryValueDanger}>{formatCurrency(flexTotal)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotalLabel}>Total Spent</Text>
              <Text style={styles.summaryTotalValue}>{formatCurrency(totalSpent)}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Fixed Commitments</Text>
              <Pressable onPress={() => console.log('Add Fixed Commitment')} style={styles.plusButton}>
                <Text style={styles.plusButtonText}>+</Text>
              </Pressable>
            </View>
            {commitments.length === 0 ? (
              <Text style={styles.emptyText}>No fixed commitments yet</Text>
            ) : (
              commitments.map((item) => (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <Text style={styles.itemTitle}>{getCommitmentName(item)}</Text>
                    <Text style={styles.itemAmount}>{formatCurrency(item.amount || 0)}</Text>
                  </View>
                  <Text style={styles.itemSubText}>{item.category}</Text>
                  <Text style={styles.itemHintText}>Due day {getDueDay(item)}</Text>
                </View>
              ))
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Flexible Spending</Text>
              <Pressable onPress={() => console.log('Add Flexible Spending')} style={styles.plusButton}>
                <Text style={styles.plusButtonText}>+</Text>
              </Pressable>
            </View>
            {flexibleSpendings.length === 0 ? (
              <Text style={styles.emptyText}>No spending recorded yet</Text>
            ) : (
              flexibleSpendings.map((item: FlexibleSpendingEntry) => (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemRow}>
                    <Text style={styles.itemTitle}>{item.category}</Text>
                    <Text style={styles.itemAmount}>{formatCurrency(item.amount || 0)}</Text>
                  </View>
                  <Text style={styles.itemSubText}>{formatShortDate(item.date)}</Text>
                  {item.notes ? <Text style={styles.itemHintText}>{item.notes}</Text> : null}
                </View>
              ))
            )}
          </View>
        </ScrollView>

        <Pressable style={styles.fab} onPress={onFabPress}>
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    content: {
      padding: theme.spacing.md,
      paddingBottom: theme.spacing.xxl + theme.spacing.lg,
      gap: theme.spacing.md,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      fontSize: theme.font.xxl,
      fontWeight: theme.fontWeight.bold,
      color: theme.colors.textPrimary,
    },
    monthText: {
      fontSize: theme.font.md,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.medium,
    },
    summaryCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: theme.spacing.sm,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    summaryLabel: {
      fontSize: theme.font.md,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.medium,
    },
    summaryValueDanger: {
      fontSize: theme.font.md,
      color: theme.colors.danger,
      fontWeight: theme.fontWeight.semibold,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.divider,
    },
    summaryTotalLabel: {
      fontSize: theme.font.lg,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
    },
    summaryTotalValue: {
      fontSize: theme.font.lg,
      color: theme.colors.danger,
      fontWeight: theme.fontWeight.bold,
    },
    section: {
      gap: theme.spacing.sm,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: theme.font.lg,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
    },
    plusButton: {
      width: 28,
      height: 28,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primaryLight,
    },
    plusButtonText: {
      fontSize: theme.font.xl,
      color: theme.colors.primary,
      fontWeight: theme.fontWeight.bold,
      lineHeight: theme.font.xl,
    },
    itemCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
      gap: theme.spacing.xs,
    },
    itemRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    itemTitle: {
      fontSize: theme.font.md,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
      flex: 1,
      marginRight: theme.spacing.sm,
    },
    itemAmount: {
      fontSize: theme.font.md,
      color: theme.colors.danger,
      fontWeight: theme.fontWeight.semibold,
    },
    itemSubText: {
      fontSize: theme.font.sm,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.medium,
    },
    itemHintText: {
      fontSize: theme.font.sm,
      color: theme.colors.textHint,
      fontWeight: theme.fontWeight.regular,
    },
    emptyText: {
      textAlign: 'center',
      color: theme.colors.textSecondary,
      fontSize: theme.font.md,
      fontWeight: theme.fontWeight.medium,
      paddingVertical: theme.spacing.md,
    },
    fab: {
      position: 'absolute',
      right: theme.spacing.md,
      bottom: theme.spacing.lg,
      width: 56,
      height: 56,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fabText: {
      color: theme.colors.surface,
      fontSize: theme.font.xxxl,
      fontWeight: theme.fontWeight.bold,
      lineHeight: theme.font.xxxl,
    },
  });
