import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { useNavigation } from '@react-navigation/native';

// Predefined categories for selection
const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];

// AddExpenseScreen: form to add a new expense
export default function AddExpenseScreen() {
  // State for form fields
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [note, setNote] = useState('');
  // Zustand store action
  const addExpense = useExpenseStore((state: any) => state.addExpense);
  // Navigation object
  const navigation = useNavigation<any>();

  // Handle form submission
  const handleSubmit = async () => {
    const amt = parseFloat(amount);
    // Validate amount
    if (isNaN(amt) || amt <= 0) {
      Alert.alert('Invalid amount');
      return;
    }
    // Build expense object
    const expense: Expense = {
      id: Date.now().toString(),
      amount: amt,
      category,
      note: note.trim() ? note : undefined,
      createdAt: Date.now(),
      source: 'manual',
    };
    // Add to store and persist
    await addExpense(expense);
    // Navigate back to Home
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Screen title */}
      <Text style={styles.title}>Add Expense</Text>
      {/* Amount input */}
      <TextInput
        style={styles.input}
        placeholder="Amount"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />
      {/* Category selector */}
      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map(cat => (
          <Button
            key={cat}
            title={cat}
            onPress={() => setCategory(cat)}
            color={cat === category ? '#007AFF' : '#aaa'}
          />
        ))}
      </View>
      {/* Note input */}
      <TextInput
        style={styles.input}
        placeholder="Note (optional)"
        value={note}
        onChangeText={setNote}
      />
      {/* Save button */}
      <Button title="Save" onPress={handleSubmit} />
    </View>
  );
}

// Styles for AddExpenseScreen
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, marginBottom: 12 },
  label: { fontWeight: 'bold', marginBottom: 4 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12, justifyContent: 'space-between' },
});
