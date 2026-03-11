import React, { useMemo, useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ScreenContainer from '../../../components/ScreenContainer';
import { useTheme } from '../../../core/theme/ThemeProvider';
import { useFinanceStore } from '../../../state/useFinanceStore';
import type { FixedCommitment, FlexibleSpendingEntry } from '../../../domain/models/financial';
import SpendingList from '../components/SpendingList';
import AddSpendingSheet from '../components/AddSpendingSheet';
import AddCommitmentSheet from '../components/AddCommitmentSheet';
import { useMonthlySpending } from '../hooks/useMonthlySpending';

export default function SpendingScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [showAddSpending, setShowAddSpending] = useState(false);
  const [showAddCommitment, setShowAddCommitment] = useState(false);
  const [editingSpending, setEditingSpending] = useState<FlexibleSpendingEntry | null>(null);
  const [editingCommitment, setEditingCommitment] = useState<FixedCommitment | null>(null);

  const commitments = useFinanceStore((state) => state.commitments);
  const flexibleSpendings = useFinanceStore((state) => state.flexibleSpendings);
  const deleteFlexibleSpending = useFinanceStore((state) => state.deleteFlexibleSpending);
  const deleteCommitment = useFinanceStore((state) => state.deleteCommitment);

  const {
    totalSpent,
    monthlyFlexibleSpendings,
    monthlyCommitments,
  } = useMonthlySpending(selectedMonth);

  const monthYear = useMemo(
    () =>
      selectedMonth.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [selectedMonth],
  );

  const fixedTotal = useMemo(
    () => monthlyCommitments.reduce((sum, item) => sum + (item.amount || 0), 0),
    [monthlyCommitments],
  );
  const flexTotal = useMemo(
    () => monthlyFlexibleSpendings.reduce((sum, item) => sum + (item.amount || 0), 0),
    [monthlyFlexibleSpendings],
  );

  const hasItems = monthlyCommitments.length > 0 || monthlyFlexibleSpendings.length > 0;

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

  const moveMonth = (step: number) => {
    const next = new Date(selectedMonth);
    next.setMonth(next.getMonth() + step);
    setSelectedMonth(new Date(next.getFullYear(), next.getMonth(), 1));
  };

  const confirmDelete = (onDelete: () => void) => {
    Alert.alert('Delete this expense?', '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  const openAddFlexible = () => {
    setEditingSpending(null);
    setShowAddSpending(true);
  };

  const openAddCommitment = () => {
    setEditingCommitment(null);
    setShowAddCommitment(true);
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
            openAddCommitment();
          }
          if (buttonIndex === 2) {
            openAddFlexible();
          }
        },
      );
      return;
    }

    Alert.alert('Add Spending', 'Choose an option', [
      {
        text: 'Add Fixed Commitment',
        onPress: openAddCommitment,
      },
      {
        text: 'Add Flexible Spending',
        onPress: openAddFlexible,
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Spending</Text>
          </View>

          <View style={styles.monthSelectorRow}>
            <Pressable style={styles.monthNavButton} onPress={() => moveMonth(-1)}>
              <Text style={styles.monthNavText}>‹</Text>
            </Pressable>
            <Text style={styles.monthText}>{monthYear}</Text>
            <Pressable style={styles.monthNavButton} onPress={() => moveMonth(1)}>
              <Text style={styles.monthNavText}>›</Text>
            </Pressable>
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

          {!hasItems ? (
            <View style={styles.emptyStateWrap}>
              <Text style={styles.emptyStateText}>Track your first expense 💸</Text>
              <Pressable style={styles.addExpenseButton} onPress={openAddFlexible}>
                <Text style={styles.addExpenseButtonText}>Add Expense</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.listsWrap}>
              <SpendingList
                sectionTitle="Flexible Spending"
                emptyMessage="No spending recorded yet"
                onAddPress={openAddFlexible}
                items={monthlyFlexibleSpendings.map((item) => ({
                  id: item.id,
                  title: item.category,
                  amount: item.amount,
                  date: item.date,
                  category: item.category,
                  notes: item.notes,
                }))}
                onEditPress={(item) => {
                  const target = flexibleSpendings.find((entry) => entry.id === item.id) || null;
                  setEditingSpending(target);
                  setShowAddSpending(true);
                }}
                onDeletePress={(item) =>
                  confirmDelete(() => deleteFlexibleSpending(item.id))
                }
              />

              <SpendingList
                sectionTitle="Fixed Commitments"
                emptyMessage="No fixed commitments yet"
                onAddPress={openAddCommitment}
                items={monthlyCommitments.map((item) => ({
                  id: item.id,
                  title: item.name || item.category,
                  amount: item.amount,
                  date: item.date,
                  category: item.category,
                  notes: item.notes,
                }))}
                onEditPress={(item) => {
                  const target = commitments.find((entry) => entry.id === item.id) || null;
                  setEditingCommitment(target);
                  setShowAddCommitment(true);
                }}
                onDeletePress={(item) =>
                  confirmDelete(() => deleteCommitment(item.id))
                }
              />
            </View>
          )}
        </View>

        <Pressable style={styles.fab} onPress={onFabPress}>
          <Text style={styles.fabText}>+</Text>
        </Pressable>

        <AddSpendingSheet
          visible={showAddSpending}
          onClose={() => {
            setShowAddSpending(false);
            setEditingSpending(null);
          }}
          editingItem={editingSpending}
        />

        <AddCommitmentSheet
          visible={showAddCommitment}
          onClose={() => {
            setShowAddCommitment(false);
            setEditingCommitment(null);
          }}
          editingItem={editingCommitment}
        />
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
      flex: 1,
      padding: theme.spacing.md,
      gap: theme.spacing.md,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    title: {
      color: theme.colors.textPrimary,
      ...theme.typography.title,
    },
    monthSelectorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      alignSelf: 'flex-start',
      gap: theme.spacing.sm,
    },
    monthNavButton: {
      width: 28,
      height: 28,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primaryLight,
      justifyContent: 'center',
      alignItems: 'center',
    },
    monthNavText: {
      color: theme.colors.primary,
      ...theme.typography.sectionTitle,
      lineHeight: theme.font.lg,
    },
    monthText: {
      color: theme.colors.textSecondary,
      ...theme.typography.bodyMedium,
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
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    summaryValueDanger: {
      color: theme.colors.danger,
      ...theme.typography.bodyMedium,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.divider,
    },
    summaryTotalLabel: {
      color: theme.colors.textPrimary,
      ...theme.typography.sectionTitle,
    },
    summaryTotalValue: {
      color: theme.colors.danger,
      ...theme.typography.sectionTitle,
    },
    emptyStateWrap: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      padding: theme.spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.md,
    },
    emptyStateText: {
      color: theme.colors.textSecondary,
      ...theme.typography.body,
      textAlign: 'center',
    },
    addExpenseButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    addExpenseButtonText: {
      color: theme.colors.surface,
      ...theme.typography.bodyMedium,
    },
    listsWrap: {
      flex: 1,
      gap: theme.spacing.md,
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
      ...theme.typography.title,
      lineHeight: theme.font.xxxl,
    },
  });
