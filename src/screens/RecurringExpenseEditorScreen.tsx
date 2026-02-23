import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Platform } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import { RootStackParamList } from '../../App';
import { RecurrenceFrequency, RecurringExpense, TransactionType } from '../types/expense';
import { useExpenseStore } from '../store/expenseStore';

const expenseCategories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];
const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];

const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function RecurringExpenseEditorScreen() {
  const addRecurringExpense = useExpenseStore((s) => s.addRecurringExpense);
  const updateRecurringExpense = useExpenseStore((s) => s.updateRecurringExpense);
  const deleteRecurringExpense = useExpenseStore((s) => s.deleteRecurringExpense);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'RecurringExpenseEditor'>>();

  const editing = route.params?.recurring;
  const isEditMode = !!editing;

  const [transactionType, setTransactionType] = useState<TransactionType>(editing?.type || 'expense');
  const categories = transactionType === 'income' ? incomeCategories : expenseCategories;
  const [amount, setAmount] = useState(editing?.amount.toString() || '');
  const [category, setCategory] = useState(editing?.category || categories[0]);
  const [note, setNote] = useState(editing?.note || '');
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(editing?.frequency || 'monthly');
  const [startDate, setStartDate] = useState<Date>(
    editing ? new Date(editing.startDate) : new Date()
  );
  const [endDateEnabled, setEndDateEnabled] = useState(!!editing?.endDate);
  const [endDate, setEndDate] = useState<Date>(
    editing?.endDate ? new Date(editing.endDate) : new Date()
  );
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!categories.includes(category)) {
      setCategory(categories[0]);
    }
  }, [categories, category]);

  const validate = () => {
    const amt = parseFloat(amount);
    if (!amount.trim()) return 'Amount is required';
    if (isNaN(amt) || amt <= 0) return 'Enter a valid amount';
    if (!category) return 'Select a category';
    if (endDateEnabled && endDate.getTime() < startDate.getTime()) return 'End date must be after start';
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    setError(err);
    if (err) return;

    const amt = parseFloat(amount);
    const payload: Omit<RecurringExpense, 'id'> = {
      amount: amt,
      category,
      note: note.trim() ? note : undefined,
      startDate: new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime(),
      endDate: endDateEnabled
        ? new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime()
        : undefined,
      frequency,
      type: transactionType,
    };

    if (isEditMode && editing) {
      await updateRecurringExpense(editing.id, payload);
    } else {
      await addRecurringExpense({ id: `rec_${Date.now()}`, ...payload });
    }

    navigation.goBack();
  };

  const handleDelete = async () => {
    if (!editing) return;
    await deleteRecurringExpense(editing.id);
    navigation.goBack();
  };

  const handleStartDateChange = (_: any, date?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (date) setStartDate(date);
  };

  const handleEndDateChange = (_: any, date?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (date) setEndDate(date);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isEditMode ? 'Edit recurring' : 'Add recurring'}</Text>

      <View style={styles.typeToggle}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            styles.typeButtonLeft,
            transactionType === 'expense' && styles.typeButtonExpenseActive,
          ]}
          onPress={() => setTransactionType('expense')}
        >
          <Text
            style={[
              styles.typeButtonText,
              transactionType === 'expense' && styles.typeButtonTextActive,
            ]}
          >
            Expense
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.typeButton,
            styles.typeButtonRight,
            transactionType === 'income' && styles.typeButtonIncomeActive,
          ]}
          onPress={() => setTransactionType('income')}
        >
          <Text
            style={[
              styles.typeButtonText,
              transactionType === 'income' && styles.typeButtonTextActive,
            ]}
          >
            Income
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Amount"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />
      {error && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            style={[styles.categoryButton, cat === category && styles.categoryButtonSelected]}
          >
            <Text
              style={[styles.categoryText, cat === category && styles.categoryTextSelected]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={[styles.input, styles.noteInput]}
        placeholder="Note (optional)"
        value={note}
        onChangeText={setNote}
      />

      <Text style={styles.label}>Frequency</Text>
      <View style={styles.frequencyRow}>
        {(['daily', 'weekly', 'monthly'] as RecurrenceFrequency[]).map((freq) => (
          <TouchableOpacity
            key={freq}
            onPress={() => setFrequency(freq)}
            style={[styles.frequencyButton, frequency === freq && styles.frequencyButtonSelected]}
          >
            <Text
              style={[styles.frequencyText, frequency === freq && styles.frequencyTextSelected]}
            >
              {freq.charAt(0).toUpperCase() + freq.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.dateRow} onPress={() => setShowStartPicker(true)}>
        <Text style={styles.dateLabel}>Start date</Text>
        <Text style={styles.dateValue}>{formatDate(startDate)}</Text>
      </TouchableOpacity>
      {showStartPicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={handleStartDateChange}
        />
      )}

      <View style={styles.endRow}>
        <Text style={styles.label}>End date</Text>
        <TouchableOpacity
          style={[styles.toggleButton, endDateEnabled && styles.toggleButtonActive]}
          onPress={() => setEndDateEnabled((prev) => !prev)}
        >
          <Text style={[styles.toggleButtonText, endDateEnabled && styles.toggleButtonTextActive]}>
            {endDateEnabled ? 'On' : 'Off'}
          </Text>
        </TouchableOpacity>
      </View>
      {endDateEnabled && (
        <TouchableOpacity style={styles.dateRow} onPress={() => setShowEndPicker(true)}>
          <Text style={styles.dateLabel}>End date</Text>
          <Text style={styles.dateValue}>{formatDate(endDate)}</Text>
        </TouchableOpacity>
      )}
      {showEndPicker && endDateEnabled && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display="default"
          onChange={handleEndDateChange}
        />
      )}

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{isEditMode ? 'Update' : 'Save'}</Text>
      </TouchableOpacity>
      {isEditMode && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Stop recurring</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  noteInput: { height: 80, textAlignVertical: 'top' },
  error: { color: '#FF3B30', marginBottom: 8 },
  label: { fontWeight: '600', color: '#444', marginBottom: 8 },
  typeToggle: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  typeButton: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  typeButtonLeft: { borderRightWidth: 1, borderRightColor: '#ddd' },
  typeButtonRight: { borderLeftWidth: 1, borderLeftColor: '#ddd' },
  typeButtonExpenseActive: { backgroundColor: '#007AFF' },
  typeButtonIncomeActive: { backgroundColor: '#34C759' },
  typeButtonText: { fontWeight: '600', color: '#444' },
  typeButtonTextActive: { color: '#fff' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  categoryButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  categoryButtonSelected: { backgroundColor: '#007AFF' },
  categoryText: { color: '#444', fontWeight: '600' },
  categoryTextSelected: { color: '#fff' },
  frequencyRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  frequencyButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  frequencyButtonSelected: { backgroundColor: '#007AFF' },
  frequencyText: { color: '#444', fontWeight: '600', fontSize: 12 },
  frequencyTextSelected: { color: '#fff' },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 12,
  },
  dateLabel: { color: '#666' },
  dateValue: { color: '#007AFF', fontWeight: '600' },
  endRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  toggleButtonActive: { backgroundColor: '#007AFF' },
  toggleButtonText: { fontWeight: '600', color: '#444' },
  toggleButtonTextActive: { color: '#fff' },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: { color: '#fff', fontWeight: '700' },
  deleteButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteButtonText: { color: '#fff', fontWeight: '700' },
});
