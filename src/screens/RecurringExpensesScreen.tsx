import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { RecurringExpense } from '../types/expense';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatFrequency = (frequency: string): string => {
  return frequency.charAt(0).toUpperCase() + frequency.slice(1);
};

export default function RecurringExpensesScreen() {
  const recurringExpenses = useExpenseStore((s) => s.recurringExpenses);
  const deleteRecurringExpense = useExpenseStore((s) => s.deleteRecurringExpense);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleDelete = (item: RecurringExpense) => {
    Alert.alert(
      'Stop recurring expense?',
      `${item.category} - ₹${item.amount.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Stop',
          style: 'destructive',
          onPress: () => deleteRecurringExpense(item.id),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => (navigation as any).navigate('RecurringExpenseEditor')}
      >
        <Text style={styles.addButtonText}>+ Add recurring</Text>
      </TouchableOpacity>

      {recurringExpenses.length === 0 ? (
        <Text style={styles.empty}>No recurring expenses yet.</Text>
      ) : (
        <FlatList
          data={recurringExpenses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.category}>{item.category}</Text>
                <Text style={styles.amount}>₹{item.amount.toFixed(2)}</Text>
              </View>
              {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
              <Text style={styles.meta}>Frequency: {formatFrequency(item.frequency)}</Text>
              <Text style={styles.meta}>Start: {formatDate(item.startDate)}</Text>
              {item.endDate ? <Text style={styles.meta}>End: {formatDate(item.endDate)}</Text> : null}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => (navigation as any).navigate('RecurringExpenseEditor', { recurring: item })}
                >
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.stopButton]}
                  onPress={() => handleDelete(item)}
                >
                  <Text style={styles.actionText}>Stop</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  empty: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 16 },
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  category: { fontWeight: '700', fontSize: 16, color: '#222' },
  amount: { fontWeight: '700', fontSize: 16, color: '#007AFF' },
  note: { color: '#666', marginBottom: 6 },
  meta: { color: '#666', fontSize: 13, marginBottom: 2 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  editButton: { backgroundColor: '#4A90E2' },
  stopButton: { backgroundColor: '#FF3B30' },
  actionText: { color: '#fff', fontWeight: '700' },
});
