
import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';


// Calculate start of today for filtering
const today = new Date();
const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

// HomeScreen: shows today's total and list of expenses

export default function HomeScreen() {
  const expenses = useExpenseStore((state) => state.expenses);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Filter and sort: latest first
  const todayExpenses = expenses
    .filter((e) => e.createdAt >= startOfDay)
    .sort((a, b) => b.createdAt - a.createdAt);
  const totalToday = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Tap handler for edit
  const handlePress = (item: Expense) => {
    navigation.navigate('AddExpense', { expense: item });
  };

  // Long press handler for delete
  const handleLongPress = (item: Expense) => {
    Alert.alert(
      'Delete this expense?',
      undefined,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteExpense(item.id),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daily Expense Tracker</Text>
      <Text style={styles.total}>Total Spent Today: ₹{totalToday.toFixed(2)}</Text>
      <FlatList
        data={todayExpenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => handlePress(item)}
            onLongPress={() => handleLongPress(item)}
            delayLongPress={350}
            activeOpacity={0.7}
          >
            <Text style={styles.category}>{item.category}</Text>
            {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
            <Text style={styles.amount}>₹{item.amount.toFixed(2)}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No expenses yet. Tap + to add your first!</Text>
        }
        contentContainerStyle={todayExpenses.length === 0 ? { flex: 1, justifyContent: 'center' } : undefined}
      />
      {/* Floating Add button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense' as never)}
        accessibilityLabel="Add Expense"
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  total: { fontSize: 18, marginBottom: 16, textAlign: 'center', color: '#333' },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fafbfc',
    borderRadius: 6,
    marginBottom: 6,
  },
  category: { fontWeight: 'bold', fontSize: 16, minWidth: 80 },
  note: { flex: 1, marginLeft: 8, color: '#666' },
  amount: { fontWeight: 'bold', color: '#007AFF', fontSize: 16, marginLeft: 8 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 32, fontSize: 16 },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    backgroundColor: '#007AFF',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
  },
  fabText: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginBottom: 2 },
});
