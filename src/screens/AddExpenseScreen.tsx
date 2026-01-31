
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';


// Predefined categories for selection
const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];

const SaveButton = ({ onPress, disabled, isEditMode }: { onPress: () => void; disabled: boolean; isEditMode: boolean }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.saveButton, disabled && styles.saveButtonDisabled]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={1}
      >
        <Text style={styles.saveButtonText}>
          {disabled ? 'Saving...' : isEditMode ? 'Update' : 'Save'}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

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
  const focusAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  useEffect(() => {
    if (lastCategory && categories.includes(lastCategory)) {
      setCategory(lastCategory);
    }
  }, [lastCategory]);

  const handleAmountFocus = () => {
    Animated.timing(focusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleAmountBlur = () => {
    Animated.timing(focusAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#ccc', '#007AFF'],
  });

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
      <Animated.View style={[styles.inputContainer, { borderColor }]}>
        <TextInput
          ref={amountRef}
          style={styles.input}
          placeholder="Amount"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
          onFocus={handleAmountFocus}
          onBlur={handleAmountBlur}
          editable={!saving}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
      </Animated.View>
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
      <SaveButton onPress={handleSubmit} disabled={saving} isEditMode={isEditMode} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  inputContainer: {
    borderWidth: 2,
    borderRadius: 6,
    marginBottom: 12,
  },
  input: { 
    padding: 10,
    fontSize: 16,
  },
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
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#b0d4ff',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  error: { color: '#f44', marginBottom: 8, textAlign: 'center' },
});
