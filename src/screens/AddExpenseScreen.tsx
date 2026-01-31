
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';


// Predefined categories for selection
const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];

// AddExpenseScreen: form to add or edit an expense
export default function AddExpenseScreen() {
  const addExpense = useExpenseStore((state) => state.addExpense);
  const updateExpense = useExpenseStore((state) => state.updateExpense);
  const lastCategory = useExpenseStore((state) => state.lastCategory);
  const setLastCategory = useExpenseStore((state) => state.setLastCategory);
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'AddExpense'>>();
  
  const editingExpense = route.params?.expense;
  const isEditMode = !!editingExpense;

  const [amount, setAmount] = useState(editingExpense?.amount.toString() || '');
  const [category, setCategory] = useState(editingExpense?.category || lastCategory || categories[0]);
  const [note, setNote] = useState(editingExpense?.note || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amountRef = useRef<TextInput>(null);

  // Auto-focus amount input on mount
  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  // Remember last used category
  useEffect(() => {
    if (lastCategory && categories.includes(lastCategory)) {
      setCategory(lastCategory);
    }
  }, [lastCategory]);

  // Inline validation
  const validate = () => {
    const amt = parseFloat(amount);
    if (!amount.trim()) return 'Amount is required';
    if (isNaN(amt) || amt <= 0) return 'Enter a valid amount';
    if (!category) return 'Select a category';
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    setError(err);
    if (err) return;
    setSaving(true);
    const amt = parseFloat(amount);
    
    if (isEditMode && editingExpense) {
      // Update existing expense
      await updateExpense(editingExpense.id, {
        amount: amt,
        category,
        note: note.trim() ? note : undefined,
      });
    } else {
      // Add new expense
      const expense: Expense = {
        id: Date.now().toString(),
        amount: amt,
        category,
        note: note.trim() ? note : undefined,
        createdAt: Date.now(),
        source: 'manual',
      };
      await addExpense(expense);
    }
    
    await setLastCategory(category);
    setSaving(false);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isEditMode ? 'Edit Expense' : 'Add Expense'}</Text>
      <TextInput
        ref={amountRef}
        style={styles.input}
        placeholder="Amount"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
        editable={!saving}
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            disabled={saving}
            style={[
              styles.categoryButton,
              cat === category && styles.categoryButtonSelected,
            ]}
          >
            <Text
              style={[
                styles.categoryButtonText,
                cat === category && styles.categoryButtonTextSelected,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder="Note (optional)"
        value={note}
        onChangeText={setNote}
        editable={!saving}
      />
      <Button title={saving ? 'Saving...' : 'Save'} onPress={handleSubmit} disabled={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, marginBottom: 12 },
  label: { fontWeight: 'bold', marginBottom: 8 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12, gap: 8 },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f5f5f5',
  },
  categoryButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  categoryButtonTextSelected: {
    color: '#fff',
  },
  error: { color: '#f44', marginBottom: 8, textAlign: 'center' },
});
