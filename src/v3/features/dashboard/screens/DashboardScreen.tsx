import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ScreenContainer from '../../../components/ScreenContainer';
import { useTheme } from '../../../core/theme/ThemeProvider';
import { useFinanceStore } from '../../../state/useFinanceStore';
import AddIncomeSheet from '../../income/components/AddIncomeSheet';
import type {
  EmiLoan,
  IncomeEntry,
  InvestmentAsset,
  LoanGiven,
} from '../../../domain/models/financial';

export default function DashboardScreen() {
  const [showAddIncome, setShowAddIncome] = useState(false);
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const cashBalance = useFinanceStore((state) => state.cashBalance);
  const incomes = useFinanceStore((state) => state.incomes);
  const commitments = useFinanceStore((state) => state.commitments);
  const flexibleSpendings = useFinanceStore((state) => state.flexibleSpendings);
  const emis = useFinanceStore((state) => state.emis);
  const loansGiven = useFinanceStore((state) => state.loansGiven);
  const investments = useFinanceStore((state) => state.investments);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning 👋';
    }
    if (hour < 18) {
      return 'Good afternoon 👋';
    }
    return 'Good evening 👋';
  }, []);

  const isCurrentMonth = (entryDate: number) => {
    const date = new Date(entryDate);
    if (Number.isNaN(date.getTime())) {
      return true;
    }
    const now = new Date();
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  };

  const toNumber = (value: unknown) => (typeof value === 'number' ? value : 0);

  const assets = useMemo(() => {
    const investmentTotal = investments.reduce((sum: number, item: InvestmentAsset) => {
      const currentValue = toNumber(
        (item as InvestmentAsset & { currentValue?: number }).currentValue,
      );
      return sum + (currentValue || toNumber(item.amount));
    }, 0);
    return investmentTotal + toNumber(cashBalance);
  }, [cashBalance, investments]);

  const liabilities = useMemo(() => {
    const emiTotal = emis.reduce((sum: number, item: EmiLoan) => {
      const outstandingBalance = toNumber(
        (item as EmiLoan & { outstandingBalance?: number }).outstandingBalance,
      );
      return sum + (outstandingBalance || toNumber(item.amount));
    }, 0);

    const loansGivenTotal = loansGiven.reduce((sum: number, item: LoanGiven) => {
      const principal = toNumber((item as LoanGiven & { principal?: number }).principal);
      return sum + (principal || toNumber(item.amount));
    }, 0);

    return emiTotal + loansGivenTotal;
  }, [emis, loansGiven]);

  const netWorth = assets - liabilities;

  const monthIncome = useMemo(
    () =>
      incomes
        .filter((entry: IncomeEntry) => isCurrentMonth(entry.date))
        .reduce((sum, entry) => sum + toNumber(entry.amount), 0),
    [incomes],
  );

  const monthSpending = useMemo(() => {
    const fixed = commitments
      .filter((entry) => isCurrentMonth(entry.date))
      .reduce((sum, entry) => sum + toNumber(entry.amount), 0);
    const flex = flexibleSpendings
      .filter((entry) => isCurrentMonth(entry.date))
      .reduce((sum, entry) => sum + toNumber(entry.amount), 0);
    return fixed + flex;
  }, [commitments, flexibleSpendings]);

  const monthSavings = monthIncome - monthSpending;

  const hasData =
    cashBalance > 0 ||
    incomes.length > 0 ||
    commitments.length > 0 ||
    flexibleSpendings.length > 0 ||
    emis.length > 0 ||
    loansGiven.length > 0 ||
    investments.length > 0;

  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;

  const quickActions = [
    { title: 'Add Income', emoji: '💵' },
    { title: 'Add Expense', emoji: '🧾' },
    { title: 'Add EMI', emoji: '🏦' },
    { title: 'Add Investment', emoji: '📈' },
  ];

  return (
    <ScreenContainer>
      {!hasData ? (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>Add your first income to get started 💰</Text>
          <Pressable
            style={({ pressed }) => [
              styles.emptyStateButton,
              pressed && styles.quickActionPressed,
            ]}
            onPress={() => setShowAddIncome(true)}
          >
            <Text style={styles.emptyStateButtonText}>Get Started</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.greetingSection}>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.greetingSubtext}>Here's your financial summary</Text>
          </View>

          <View style={styles.netWorthCard}>
            <Text style={styles.cardLabel}>Net Worth</Text>
            <Text style={styles.netWorthAmount}>{formatCurrency(netWorth)}</Text>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Assets</Text>
              <Text style={styles.assetsValue}>{formatCurrency(assets)}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Liabilities</Text>
              <Text style={styles.liabilitiesValue}>{formatCurrency(liabilities)}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>This Month</Text>
            <View style={styles.metricRow}>
              <View style={styles.metricCard}>
                <Text style={styles.metricIcon}>🟢</Text>
                <Text style={styles.metricLabel}>Income</Text>
                <Text style={styles.metricValue}>{formatCurrency(monthIncome)}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricIcon}>🔴</Text>
                <Text style={styles.metricLabel}>Spending</Text>
                <Text style={styles.metricValue}>{formatCurrency(monthSpending)}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricIcon}>💙</Text>
                <Text style={styles.metricLabel}>Savings</Text>
                <Text style={styles.metricValue}>{formatCurrency(monthSavings)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              {quickActions.map((action) => (
                <Pressable
                  key={action.title}
                  style={({ pressed }) => [
                    styles.quickActionCard,
                    pressed && styles.quickActionPressed,
                  ]}
                  onPress={() => {
                    if (action.title === 'Add Income') {
                      setShowAddIncome(true);
                      return;
                    }
                    console.log(action.title);
                  }}
                >
                  <Text style={styles.quickActionEmoji}>{action.emoji}</Text>
                  <Text style={styles.quickActionText}>{action.title}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
      <AddIncomeSheet
        visible={showAddIncome}
        onClose={() => setShowAddIncome(false)}
      />
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    content: {
      padding: theme.spacing.md,
      gap: theme.spacing.md,
    },
    greetingSection: {
      marginBottom: theme.spacing.sm,
    },
    greeting: {
      fontSize: theme.font.xxl,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
    },
    greetingSubtext: {
      marginTop: theme.spacing.xs,
      fontSize: theme.font.md,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.medium,
    },
    netWorthCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    cardLabel: {
      fontSize: theme.font.md,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.medium,
    },
    netWorthAmount: {
      marginTop: theme.spacing.xs,
      marginBottom: theme.spacing.md,
      fontSize: theme.font.xxxl,
      color: theme.colors.primary,
      fontWeight: theme.fontWeight.bold,
    },
    breakdownRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: theme.spacing.xs,
    },
    breakdownLabel: {
      fontSize: theme.font.md,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.medium,
    },
    assetsValue: {
      fontSize: theme.font.md,
      color: theme.colors.success,
      fontWeight: theme.fontWeight.semibold,
    },
    liabilitiesValue: {
      fontSize: theme.font.md,
      color: theme.colors.danger,
      fontWeight: theme.fontWeight.semibold,
    },
    section: {
      gap: theme.spacing.sm,
    },
    sectionTitle: {
      fontSize: theme.font.lg,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.bold,
    },
    metricRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    metricCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.sm,
      alignItems: 'center',
    },
    metricIcon: {
      fontSize: theme.font.lg,
    },
    metricLabel: {
      marginTop: theme.spacing.xs,
      fontSize: theme.font.sm,
      color: theme.colors.textSecondary,
      fontWeight: theme.fontWeight.medium,
    },
    metricValue: {
      marginTop: theme.spacing.xs,
      fontSize: theme.font.md,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.semibold,
      textAlign: 'center',
    },
    quickActionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: theme.spacing.sm,
    },
    quickActionCard: {
      width: '48%',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    quickActionPressed: {
      backgroundColor: theme.colors.primaryLight,
      borderColor: theme.colors.primary,
    },
    quickActionEmoji: {
      fontSize: theme.font.xl,
      marginBottom: theme.spacing.xs,
    },
    quickActionText: {
      fontSize: theme.font.sm,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.semibold,
    },
    emptyStateContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.lg,
    },
    emptyStateText: {
      fontSize: theme.font.lg,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.md,
      fontWeight: theme.fontWeight.medium,
    },
    emptyStateButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
    },
    emptyStateButtonText: {
      color: theme.colors.surface,
      fontSize: theme.font.md,
      fontWeight: theme.fontWeight.bold,
    },
  });
