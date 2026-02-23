import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import DateTimePicker from '@react-native-community/datetimepicker';

// Helper: get start of current month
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
    <View style={styles.container}>
      <Text style={styles.title}>Monthly Summary</Text>
      <View style={styles.monthSelector}>
        <TouchableOpacity onPress={goToPreviousMonth} style={styles.monthArrow}>
          <Text style={styles.monthArrowText}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.monthButton}>
          <Text style={styles.monthText}>{formatMonthYear(selectedMonth)}</Text>
          <Text style={styles.calendarIcon}>📅</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={goToNextMonth} 
          style={[styles.monthArrow, isCurrentMonth && styles.monthArrowDisabled]}
          disabled={isCurrentMonth}
        >
          <Text style={[styles.monthArrowText, isCurrentMonth && styles.monthArrowTextDisabled]}>›</Text>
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
      <View style={styles.summaryBox}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Income:</Text>
          <Text style={styles.incomeText}>+₹{totalIncome.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Expenses:</Text>
          <Text style={styles.expenseText}>₹{totalExpenses.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.balanceRow]}>
          <Text style={styles.balanceLabel}>Balance:</Text>
          <Text style={[styles.balanceText, balance < 0 && styles.negativeBalance]}>
            ₹{balance.toFixed(2)}
          </Text>
        </View>
      </View>
      <Text style={styles.section}>Expenses by Category</Text>
      {categoryList.length === 0 ? (
        <Text style={styles.empty}>No expenses this month.</Text>
      ) : (
        <FlatList
          data={categoryList}
          keyExtractor={([cat]) => cat}
          renderItem={({ item: [cat, amt] }) => (
            <View style={styles.row}>
              <Text style={styles.cat}>{cat}</Text>
              <Text style={styles.amt}>₹{amt.toFixed(2)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 12,
  },
  monthButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  monthText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  calendarIcon: {
    fontSize: 16,
  },
  monthArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthArrowDisabled: {
    backgroundColor: '#f8f8f8',
  },
  monthArrowText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  monthArrowTextDisabled: {
    color: '#ccc',
  },
  summaryBox: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  incomeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#34C759',
  },
  expenseText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  balanceRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  balanceLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  balanceText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#34C759',
  },
  negativeBalance: {
    color: '#FF3B30',
  },
  section: { fontWeight: 'bold', marginBottom: 8, fontSize: 16, color: '#444' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#eee' },
  cat: { fontSize: 16, color: '#222' },
  amt: { fontWeight: 'bold', color: '#007AFF', fontSize: 16 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 32, fontSize: 16 },
});
