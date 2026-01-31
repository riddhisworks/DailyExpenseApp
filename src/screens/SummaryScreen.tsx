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
  const total = thisMonth.reduce((sum, e) => sum + e.amount, 0);

  // Category-wise totals
  const categoryTotals: { [cat: string]: number } = {};
  thisMonth.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });
  const categoryList = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Monthly Summary</Text>
      <Text style={styles.total}>This Month: ₹{total.toFixed(2)}</Text>
      <Text style={styles.section}>By Category</Text>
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
  total: { fontSize: 18, marginBottom: 16, textAlign: 'center', color: '#333' },
  section: { fontWeight: 'bold', marginBottom: 8, fontSize: 16, color: '#444' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#eee' },
  cat: { fontSize: 16, color: '#222' },
  amt: { fontWeight: 'bold', color: '#007AFF', fontSize: 16 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 32, fontSize: 16 },
});
