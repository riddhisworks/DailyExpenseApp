import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  useColorScheme,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useExpenseStore } from '../store/expenseStore';
import PieChart from '../ui/components/charts/PieChart';
import LineChart from '../ui/components/charts/LineChart';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';
import {
  BalanceCard,
  CategoryChip,
  GraphCard,
  InsightCard,
  PrimaryButton,
  SecondaryButton,
  TransactionListItem,
  VoiceFloatingButton,
} from '../ui/components/fintech';
import {
  buildTrend,
  formatMonthLabel,
  getCategoryBreakdown,
  getMonthOverMonth,
  getMonthRange,
  getMonthlySummary,
  getTopCategory,
} from '../domain/services/analyticsService';

const CHART_COLORS = ['#7BC4A4', '#8DE1AC', '#5FB390', '#F7C873', '#F28B82', '#9BCBB6'];

const formatCurrency = (value: number) => `₹${value.toFixed(2)}`;

const formatMonthYear = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
};

export default function DashboardScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
  const styles = useMemo(() => createStyles(isCompactAndroid), [isCompactAndroid]);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const expenses = useExpenseStore((s) => s.expenses);
  const getRecurringExpensesForRange = useExpenseStore((s) => s.getRecurringExpensesForRange);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { start, end } = getMonthRange(selectedMonth);
  const recurringInMonth = getRecurringExpensesForRange(start, end);

  const currentTransactions = useMemo(() => {
    return [
      ...expenses.filter((e) => e.createdAt >= start && e.createdAt <= end),
      ...recurringInMonth,
    ];
  }, [expenses, start, end, recurringInMonth]);

  const summary = useMemo(() => getMonthlySummary(currentTransactions), [currentTransactions]);
  const categoryBreakdown = useMemo(() => getCategoryBreakdown(currentTransactions), [currentTransactions]);
  const topCategory = useMemo(() => getTopCategory(categoryBreakdown), [categoryBreakdown]);

  const previousMonth = useMemo(() => {
    const d = new Date(selectedMonth);
    d.setMonth(d.getMonth() - 1);
    return d;
  }, [selectedMonth]);

  const previousTransactions = useMemo(() => {
    const prevRange = getMonthRange(previousMonth);
    const recurringPrev = getRecurringExpensesForRange(prevRange.start, prevRange.end);
    return [
      ...expenses.filter((e) => e.createdAt >= prevRange.start && e.createdAt <= prevRange.end),
      ...recurringPrev,
    ];
  }, [expenses, previousMonth, getRecurringExpensesForRange]);

  const mom = useMemo(() => {
    const prevSummary = getMonthlySummary(previousTransactions);
    return getMonthOverMonth(summary, prevSummary);
  }, [summary, previousTransactions]);

  const trendData = useMemo(() => {
    const monthsBack = 6;
    const points = Array.from({ length: monthsBack }).map((_, i) => {
      const d = new Date(selectedMonth);
      d.setMonth(d.getMonth() - (monthsBack - 1 - i));
      const range = getMonthRange(d);
      const recurring = getRecurringExpensesForRange(range.start, range.end);
      const tx = [
        ...expenses.filter((e) => e.createdAt >= range.start && e.createdAt <= range.end),
        ...recurring,
      ];
      const monthSummary = getMonthlySummary(tx);
      return {
        label: formatMonthLabel(d),
        income: monthSummary.income,
        expense: monthSummary.expense,
        savings: monthSummary.savings,
      };
    });
    return buildTrend(points);
  }, [selectedMonth, expenses, getRecurringExpensesForRange]);

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (event.type === 'set' && date) {
      setSelectedMonth(date);
    }
  };

  const goToPreviousMonth = () => {
    const newDate = new Date(selectedMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    setSelectedMonth(newDate);
  };

  const goToNextMonth = () => {
    const today = new Date();
    const newDate = new Date(selectedMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    if (newDate <= today) {
      setSelectedMonth(newDate);
    }
  };

  const isCurrentMonth = selectedMonth.getMonth() === new Date().getMonth() &&
    selectedMonth.getFullYear() === new Date().getFullYear();

  const netBalance = summary.income - summary.expense;

  const insightTone = mom.expensePct !== null && mom.expensePct > 12 ? 'warning' : 'success';
  const insightText = topCategory
    ? `${topCategory.category} leads this month at ${formatCurrency(topCategory.amount)}. ${
        mom.expensePct !== null
          ? `Expense change vs last month: ${mom.expensePct.toFixed(1)}%.`
          : 'No month-over-month baseline yet.'
      }`
    : 'Add a few transactions to unlock smart spending insights.';

  const recentTransactions = [...currentTransactions]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.content}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>Hello 👋</Text>
            <Text style={[styles.title, theme.typography.heading, { color: theme.colors.textPrimary }]}>Your Spendary Dashboard</Text>
          </View>
        </View>

        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={goToPreviousMonth} style={styles.monthArrow}>
            <Text style={[styles.monthArrowText, { color: theme.colors.primaryDark }]}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={[styles.monthButton, { backgroundColor: theme.colors.card, borderRadius: theme.radius.pill }]}
          >
            <Text style={[styles.monthText, { color: theme.colors.textPrimary }]}>{formatMonthYear(selectedMonth)}</Text>
            <Text style={styles.calendarIcon}>📅</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={goToNextMonth}
            style={[styles.monthArrow, isCurrentMonth && styles.monthArrowDisabled]}
            disabled={isCurrentMonth}
          >
            <Text style={[styles.monthArrowText, { color: theme.colors.primaryDark }, isCurrentMonth && styles.monthArrowTextDisabled]}>›</Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={selectedMonth}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}

        <BalanceCard
          theme={theme}
          title="Total Balance"
          balance={netBalance}
          subtitle={`Income ${formatCurrency(summary.income)} · Expense ${formatCurrency(summary.expense)}`}
        />

        <View style={styles.sectionGap}>
          <InsightCard
            theme={theme}
            title="Smart Insight"
            body={insightText}
            tone={insightTone}
          />
        </View>

        <View style={styles.quickActionsRow}>
          <View style={styles.quickActionButton}>
            <PrimaryButton
              label="Add Expense"
              onPress={() => navigation.navigate('AddExpense', {})}
              theme={theme}
            />
          </View>
          <View style={styles.quickActionButton}>
            <SecondaryButton
              label="View Summary"
              onPress={() => navigation.navigate('Summary')}
              theme={theme}
            />
          </View>
        </View>

        <GraphCard theme={theme}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Spending Trend</Text>
          <LineChart
            width={320}
            height={170}
            data={trendData.map((t) => ({ label: t.label, income: t.income, expense: t.expense }))}
            incomeColor={theme.colors.success}
            expenseColor={theme.colors.danger}
            axisColor={theme.colors.divider}
          />
          <View style={styles.chartLegendRow}>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: theme.colors.success }]} />
              <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Income</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: theme.colors.danger }]} />
              <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Expense</Text>
            </View>
          </View>
        </GraphCard>

        <View style={styles.sectionGap}>
          <GraphCard theme={theme}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Category Split</Text>
            <View style={styles.pieRow}>
              <PieChart
                size={160}
                data={categoryBreakdown.map((item, idx) => ({
                  value: item.amount,
                  color: CHART_COLORS[idx % CHART_COLORS.length],
                }))}
              />
              <View style={styles.pieLegend}>
                {categoryBreakdown.slice(0, 6).map((item, idx) => (
                  <View key={item.category} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }]} />
                    <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
                      {item.category} ({item.percentage.toFixed(0)}%)
                    </Text>
                  </View>
                ))}
              </View>
            </View>
            {categoryBreakdown.length === 0 && (
              <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>No expenses for this month.</Text>
            )}
          </GraphCard>
        </View>

        <View style={styles.chipsRow}>
          {categoryBreakdown.slice(0, 4).map((item) => (
            <CategoryChip key={item.category} theme={theme} label={item.category} />
          ))}
        </View>

        <GraphCard theme={theme}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Recent Transactions</Text>
          {recentTransactions.length === 0 ? (
            <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>No transactions found.</Text>
          ) : (
            recentTransactions.map((item) => (
              <TransactionListItem key={item.id} theme={theme} item={item} />
            ))
          )}
        </GraphCard>

        <View style={styles.sectionGap}>
          <GraphCard theme={theme}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Month-over-Month</Text>
            <View style={styles.momRow}>
              <Text style={[styles.momLabel, { color: theme.colors.textSecondary }]}>Income</Text>
              <Text style={[styles.momValue, { color: theme.colors.textPrimary }]}>{mom.incomePct === null ? '-' : `${mom.incomePct.toFixed(1)}%`}</Text>
            </View>
            <View style={styles.momRow}>
              <Text style={[styles.momLabel, { color: theme.colors.textSecondary }]}>Expense</Text>
              <Text style={[styles.momValue, { color: theme.colors.textPrimary }]}>{mom.expensePct === null ? '-' : `${mom.expensePct.toFixed(1)}%`}</Text>
            </View>
            <View style={styles.momRow}>
              <Text style={[styles.momLabel, { color: theme.colors.textSecondary }]}>Savings</Text>
              <Text style={[styles.momValue, { color: theme.colors.textPrimary }]}>{mom.savingsPct === null ? '-' : `${mom.savingsPct.toFixed(1)}%`}</Text>
            </View>
          </GraphCard>
        </View>
      </ScrollView>

      <View style={styles.voiceFabWrap}>
        <VoiceFloatingButton
          theme={theme}
          onPress={() => navigation.navigate('AddExpense', {})}
        />
      </View>
    </View>
  );
}

const createStyles = (compact: boolean) => StyleSheet.create({
  screen: { flex: 1 },
  container: { flex: 1 },
  content: { padding: compact ? 16 : 20, paddingBottom: compact ? 104 : 120 },
  headerRow: {
    marginBottom: compact ? 14 : 20,
  },
  greeting: {
    fontSize: compact ? 12 : 13,
    fontWeight: '400',
    marginBottom: 4,
  },
  title: {
    lineHeight: compact ? 24 : 28,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: compact ? 16 : 22,
    gap: compact ? 8 : 12,
  },
  monthButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: compact ? 16 : 20,
    paddingVertical: compact ? 8 : 10,
    gap: 8,
  },
  monthText: { fontSize: compact ? 15 : 16, fontWeight: '600' },
  calendarIcon: { fontSize: 16 },
  monthArrow: {
    width: compact ? 34 : 40,
    height: compact ? 34 : 40,
    borderRadius: compact ? 17 : 20,
    backgroundColor: '#ffffff80',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthArrowDisabled: { backgroundColor: '#f8f8f8' },
  monthArrowText: { fontSize: compact ? 24 : 28, fontWeight: 'bold' },
  monthArrowTextDisabled: { color: '#ccc' },
  sectionGap: {
    marginTop: compact ? 14 : 20,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: compact ? 14 : 20,
  },
  quickActionButton: {
    flex: 1,
    width: '48%',
  },
  sectionTitle: { fontSize: compact ? 15 : 16, fontWeight: '700', marginBottom: compact ? 10 : 14 },
  pieRow: { flexDirection: 'row', gap: compact ? 12 : 16 },
  pieLegend: { flex: 1, justifyContent: 'center' },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: compact ? 11 : 12 },
  empty: { textAlign: 'center', marginTop: 8, fontSize: compact ? 13 : 14 },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: compact ? 14 : 20,
  },
  chartLegendRow: { flexDirection: 'row', gap: compact ? 12 : 16, marginTop: 8 },
  momRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: compact ? 8 : 10 },
  momLabel: { fontSize: compact ? 13 : 14 },
  momValue: { fontWeight: '600', fontSize: compact ? 13 : 14 },
  voiceFabWrap: {
    position: 'absolute',
    right: compact ? 16 : 20,
    bottom: compact ? 16 : 24,
  },
});
