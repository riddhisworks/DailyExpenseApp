import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';

// Helper: get start of current month
function getMonthStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
}

export default function SummaryScreen() {
  const expenses = useExpenseStore((s) => s.expenses);
  const monthStart = getMonthStart();
  const thisMonth = expenses.filter((e) => e.createdAt >= monthStart);
  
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Monthly Summary</Text>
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
