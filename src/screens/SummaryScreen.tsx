import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, useColorScheme } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

function getMonthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1).getTime();
}

function getMonthEnd(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59).getTime();
}

function formatMonthYear(date: Date): string {
  const options: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

export default function SummaryScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
  const styles = React.useMemo(() => createStyles(isCompactAndroid), [isCompactAndroid]);
  const expenses = useExpenseStore((s) => s.expenses);
  const getRecurringExpensesForRange = useExpenseStore((s) => s.getRecurringExpensesForRange);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const monthStart = getMonthStart(selectedMonth);
  const monthEnd = getMonthEnd(selectedMonth);
  const recurringInMonth = getRecurringExpensesForRange(monthStart, monthEnd);
  const thisMonth = [
    ...expenses.filter((e) => e.createdAt >= monthStart && e.createdAt <= monthEnd),
    ...recurringInMonth,
  ];

  const totalIncome = thisMonth
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = thisMonth
    .filter((e) => e.type !== 'income')
    .reduce((sum, e) => sum + e.amount, 0);
  const balance = totalIncome - totalExpenses;

  const categoryTotals: { [cat: string]: number } = {};
  thisMonth.filter((e) => e.type !== 'income').forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });
  const categoryList = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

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

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Monthly Summary</Text>

      <View style={[styles.monthSelector, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
        <TouchableOpacity onPress={goToPreviousMonth} style={[styles.monthArrow, { backgroundColor: theme.colors.primaryLight }]}>
          <Text style={[styles.monthArrowText, { color: theme.colors.primaryDark }]}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.monthButton}>
          <Text style={[styles.monthText, { color: theme.colors.textPrimary }]}>{formatMonthYear(selectedMonth)}</Text>
          <Text style={styles.calendarIcon}>📅</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={goToNextMonth}
          style={[styles.monthArrow, { backgroundColor: theme.colors.primaryLight }, isCurrentMonth && styles.monthArrowDisabled]}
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

      <View style={[styles.summaryBox, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>Income</Text>
          <Text style={[styles.incomeText, { color: theme.colors.success }]}>+₹{totalIncome.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>Expenses</Text>
          <Text style={[styles.expenseText, { color: theme.colors.primaryDark }]}>₹{totalExpenses.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.balanceRow, { borderTopColor: theme.colors.divider }]}> 
          <Text style={[styles.balanceLabel, { color: theme.colors.textPrimary }]}>Balance</Text>
          <Text style={[styles.balanceText, { color: balance < 0 ? theme.colors.danger : theme.colors.success }]}>
            ₹{balance.toFixed(2)}
          </Text>
        </View>
      </View>

      <Text style={[styles.section, { color: theme.colors.textSecondary }]}>Expenses by Category</Text>
      {categoryList.length === 0 ? (
        <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>No expenses this month.</Text>
      ) : (
        <FlatList
          data={categoryList}
          keyExtractor={([cat]) => cat}
          renderItem={({ item: [cat, amt] }) => (
            <View style={[styles.row, { borderBottomColor: theme.colors.divider }]}> 
              <Text style={[styles.cat, { color: theme.colors.textPrimary }]}>{cat}</Text>
              <Text style={[styles.amt, { color: theme.colors.primaryDark }]}>₹{amt.toFixed(2)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const createStyles = (compact: boolean) => StyleSheet.create({
  container: { flex: 1, padding: compact ? 12 : 16 },
  title: { fontSize: compact ? 22 : 24, fontWeight: '700', marginBottom: compact ? 10 : 12, fontFamily: 'SF Pro Display' },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: compact ? 12 : 16,
    padding: compact ? 8 : 10,
  },
  monthButton: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  monthText: { fontSize: compact ? 15 : 16, fontWeight: '600', fontFamily: 'SF Pro Display' },
  calendarIcon: { fontSize: compact ? 14 : 16 },
  monthArrow: { width: compact ? 32 : 36, height: compact ? 32 : 36, borderRadius: compact ? 16 : 18, alignItems: 'center', justifyContent: 'center' },
  monthArrowDisabled: { opacity: 0.5 },
  monthArrowText: { fontSize: compact ? 20 : 24, fontWeight: '700', fontFamily: 'SF Pro Display' },
  monthArrowTextDisabled: { color: '#ccc' },
  summaryBox: { padding: compact ? 12 : 16, marginBottom: compact ? 14 : 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: compact ? 6 : 8 },
  summaryLabel: { fontSize: compact ? 14 : 15, fontFamily: 'SF Pro Display' },
  incomeText: { fontSize: compact ? 16 : 18, fontWeight: '700', fontFamily: 'SF Pro Display' },
  expenseText: { fontSize: compact ? 16 : 18, fontWeight: '700', fontFamily: 'SF Pro Display' },
  balanceRow: { marginTop: compact ? 6 : 8, paddingTop: compact ? 10 : 12, borderTopWidth: 1 },
  balanceLabel: { fontSize: compact ? 16 : 18, fontWeight: '700', fontFamily: 'SF Pro Display' },
  balanceText: { fontSize: compact ? 18 : 20, fontWeight: '700', fontFamily: 'SF Pro Display' },
  section: { fontWeight: '600', marginBottom: 8, fontSize: compact ? 13 : 14, fontFamily: 'SF Pro Display' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: compact ? 8 : 10, borderBottomWidth: 1 },
  cat: { fontSize: compact ? 15 : 16, fontFamily: 'SF Pro Display' },
  amt: { fontWeight: '700', fontSize: compact ? 15 : 16, fontFamily: 'SF Pro Display' },
  empty: { textAlign: 'center', marginTop: compact ? 24 : 32, fontSize: compact ? 15 : 16, fontFamily: 'SF Pro Display' },
});
