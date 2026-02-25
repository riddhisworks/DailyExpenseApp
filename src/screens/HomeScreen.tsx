import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { useExpenseStore } from '../store/expenseStore';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';
import { BalanceCard, CategoryItem, FloatingActionButton, InsightCard } from '../ui/components/home';

type InsightKind = 'warning' | 'increase' | 'suggestion';

const categoryIconMap: Record<string, string> = {
  Food: '🍽️',
  Transport: '🚗',
  Shopping: '🛍️',
  Bills: '🧾',
  Salary: '💼',
  Freelance: '🧑‍💻',
  Investment: '📈',
  Gift: '🎁',
  Other: '📦',
};

const getMonthStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getTime();
const getMonthEnd = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999).getTime();

const getLastMonthRange = (date: Date) => {
  const lastMonthDate = new Date(date.getFullYear(), date.getMonth() - 1, 1);
  return {
    start: getMonthStart(lastMonthDate),
    end: getMonthEnd(lastMonthDate),
  };
};

export default function HomeScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
  const styles = useMemo(() => createStyles(theme, isCompactAndroid), [theme, isCompactAndroid]);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const expenses = useExpenseStore((state) => state.expenses);
  const budgets = useExpenseStore((state) => state.budgets);
  const recurringExpenses = useExpenseStore((state) => state.recurringExpenses);
  const calculateCategorySpent = useExpenseStore((state) => state.calculateCategorySpent);
  const getRecurringExpensesForRange = useExpenseStore((state) => state.getRecurringExpensesForRange);

  const today = new Date();
  const thisMonthStart = getMonthStart(today);
  const thisMonthEnd = getMonthEnd(today);
  const lastMonthRange = getLastMonthRange(today);

  const recurringCurrentMonth = getRecurringExpensesForRange(thisMonthStart, thisMonthEnd);
  const recurringLastMonth = getRecurringExpensesForRange(lastMonthRange.start, lastMonthRange.end);

  const currentMonthAll = useMemo(
    () => [
      ...expenses.filter((item) => item.createdAt >= thisMonthStart && item.createdAt <= thisMonthEnd),
      ...recurringCurrentMonth,
    ],
    [expenses, recurringCurrentMonth, thisMonthStart, thisMonthEnd]
  );

  const previousMonthAll = useMemo(
    () => [
      ...expenses.filter((item) => item.createdAt >= lastMonthRange.start && item.createdAt <= lastMonthRange.end),
      ...recurringLastMonth,
    ],
    [expenses, recurringLastMonth, lastMonthRange.end, lastMonthRange.start]
  );

  const totalExpenseThisMonth = useMemo(
    () =>
      currentMonthAll
        .filter((item) => item.type !== 'income')
        .reduce((sum, item) => sum + item.amount, 0),
    [currentMonthAll]
  );

  const totalIncomeThisMonth = useMemo(
    () =>
      currentMonthAll
        .filter((item) => item.type === 'income')
        .reduce((sum, item) => sum + item.amount, 0),
    [currentMonthAll]
  );

  const totalExpenseLastMonth = useMemo(
    () =>
      previousMonthAll
        .filter((item) => item.type !== 'income')
        .reduce((sum, item) => sum + item.amount, 0),
    [previousMonthAll]
  );

  const netBalance = totalIncomeThisMonth - totalExpenseThisMonth;
  const expenseChangePct =
    totalExpenseLastMonth <= 0
      ? totalExpenseThisMonth > 0
        ? 100
        : 0
      : ((totalExpenseThisMonth - totalExpenseLastMonth) / totalExpenseLastMonth) * 100;

  const categoriesData = useMemo(() => {
    const totals: Record<string, number> = {};
    currentMonthAll
      .filter((item) => item.type !== 'income')
      .forEach((item) => {
        totals[item.category] = (totals[item.category] || 0) + item.amount;
      });

    const sorted = Object.entries(totals)
      .map(([category, amount]) => ({
        category,
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);

    return sorted.map((entry) => ({
      ...entry,
      percentage: totalExpenseThisMonth > 0 ? (entry.amount / totalExpenseThisMonth) * 100 : 0,
      icon: categoryIconMap[entry.category] || '💳',
    }));
  }, [currentMonthAll, totalExpenseThisMonth]);

  const insight = useMemo((): { type: InsightKind; title: string; description: string } => {
    const budgetWarning = budgets
      .map((budget) => {
        const spent = calculateCategorySpent(budget.category, budget.period);
        const usage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
        return { category: budget.category, usage };
      })
      .find((entry) => entry.usage >= 80);

    if (budgetWarning) {
      return {
        type: 'warning',
        title: 'Budget alert',
        description: `${budgetWarning.category} is at ${budgetWarning.usage.toFixed(0)}% of your budget.`,
      };
    }

    if (expenseChangePct > 10) {
      return {
        type: 'increase',
        title: 'Spending increased',
        description: `You spent ${expenseChangePct.toFixed(1)}% more than last month.`,
      };
    }

    if (recurringExpenses.length === 0) {
      return {
        type: 'suggestion',
        title: 'Smart suggestion',
        description: 'Add recurring transactions to automate your monthly tracking.',
      };
    }

    return {
      type: 'suggestion',
      title: 'Healthy progress',
      description: 'Your spending is stable and recurring plans are up to date.',
    };
  }, [budgets, calculateCategorySpent, expenseChangePct, recurringExpenses.length]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerWrap}>
          <Text style={styles.greeting}>Good evening, UserName 👋</Text>
          <Text style={styles.subtitle}>Here’s your money summary</Text>
        </View>

        <BalanceCard
          theme={theme}
          totalExpense={totalExpenseThisMonth}
          netBalance={netBalance}
          monthChangePct={expenseChangePct}
        />

        <InsightCard
          theme={theme}
          type={insight.type}
          title={insight.title}
          description={insight.description}
        />

        <Text style={styles.sectionTitle}>Category Breakdown</Text>
        {categoriesData.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No spending this month</Text>
            <Text style={styles.emptySubtitle}>Start adding expenses to see category insights.</Text>
          </View>
        ) : (
          categoriesData.map((item) => (
            <CategoryItem
              key={item.category}
              theme={theme}
              icon={item.icon}
              category={item.category}
              amount={item.amount}
              percentage={item.percentage}
            />
          ))
        )}
      </ScrollView>

      <FloatingActionButton
        theme={theme}
        compact={isCompactAndroid}
        onPress={() => navigation.navigate('AddExpense', {})}
      />
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof getTheme>, compact: boolean) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: compact ? theme.spacing.md : theme.spacing.lg,
      paddingBottom: compact ? 142 : 160,
    },
    headerWrap: {
      marginBottom: compact ? theme.spacing.md : theme.spacing.lg,
    },
    greeting: {
      color: theme.colors.textPrimary,
      fontSize: compact ? 24 : 28,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
      marginBottom: 6,
    },
    subtitle: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      fontFamily: theme.typography.fontFamily.medium,
    },
    sectionTitle: {
      color: theme.colors.textPrimary,
      fontSize: compact ? 17 : 18,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
      marginBottom: theme.spacing.md,
      marginTop: theme.spacing.xs,
    },
    emptyCard: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.xl,
      ...theme.shadows.subtle,
    },
    emptyTitle: {
      color: theme.colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
      marginBottom: 4,
    },
    emptySubtitle: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      fontFamily: theme.typography.fontFamily.medium,
    },
  });
