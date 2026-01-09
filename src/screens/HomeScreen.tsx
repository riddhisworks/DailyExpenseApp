import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';

// Calculate start of today for filtering
const today = new Date();
const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

// HomeScreen: shows today's total and list of expenses
export default function HomeScreen() {
  // Get all expenses from Zustand store
  const expenses = useExpenseStore(state => state.expenses);
  // Filter expenses for today only
  const todayExpenses = expenses.filter(e => e.createdAt >= startOfDay);
  // Calculate total spent today
  const totalToday = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <View style={styles.container}>
      {/* App title */}
      <Text style={styles.title}>Daily Expense Tracker</Text>
      {/* Total spent today */}
      <Text style={styles.total}>Total Spent Today: ₹{totalToday.toFixed(2)}</Text>
      {/* List of today's expenses */}
      <FlatList
        data={todayExpenses}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            {/* Expense category */}
            <Text style={styles.category}>{item.category}</Text>
            {/* Optional note */}
            {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
            {/* Amount */}
            <Text style={styles.amount}>₹{item.amount.toFixed(2)}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No expenses today.</Text>}
      />
    </View>
  );
}

// Styles for HomeScreen
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  total: { fontSize: 18, marginBottom: 16, textAlign: 'center', color: '#333' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
  category: { fontWeight: 'bold', fontSize: 16 },
  note: { flex: 1, marginLeft: 8, color: '#666' },
  amount: { fontWeight: 'bold', color: '#007AFF', fontSize: 16 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 32 },
});
