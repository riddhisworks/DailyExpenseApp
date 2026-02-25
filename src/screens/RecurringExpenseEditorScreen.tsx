import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Platform, useColorScheme } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import { RootStackParamList } from '../../App';
import { RecurrenceFrequency, RecurringExpense, TransactionType } from '../types/expense';
import { useExpenseStore } from '../store/expenseStore';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

const expenseCategories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];
const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];

const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function RecurringExpenseEditorScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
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
  const inactiveTabTextStyle = { color: theme.colors.textSecondary };
  const inactiveTextStyle = { color: theme.colors.textPrimary };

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
    <View style={[styles.container, isCompactAndroid && styles.containerCompact, { backgroundColor: theme.colors.background }]}> 
      <Text style={[styles.title, isCompactAndroid && styles.titleCompact, { color: theme.colors.textPrimary }]}>{isEditMode ? 'Edit recurring' : 'Add recurring'}</Text>

      <View style={[styles.typeToggle, { borderRadius: theme.radius.lg, borderColor: theme.colors.divider }]}> 
        <TouchableOpacity
          style={[
            styles.typeButton,
            styles.typeButtonLeft,
            transactionType === 'expense' && { backgroundColor: theme.colors.primary },
          ]}
          onPress={() => setTransactionType('expense')}
        >
          <Text
            style={[
              styles.typeButtonText,
              transactionType === 'expense' ? styles.activeText : inactiveTabTextStyle,
            ]}
          >
            Expense
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.typeButton,
            styles.typeButtonRight,
            transactionType === 'income' && { backgroundColor: theme.colors.success },
          ]}
          onPress={() => setTransactionType('income')}
        >
          <Text
            style={[
              styles.typeButtonText,
              transactionType === 'income' ? styles.activeText : inactiveTabTextStyle,
            ]}
          >
            Income
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={[styles.input, isCompactAndroid && styles.inputCompact, { borderColor: theme.colors.divider, borderRadius: theme.radius.lg, color: theme.colors.textPrimary }]}
        placeholder="Amount"
        placeholderTextColor={theme.colors.textSecondary}
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />
      {error && <Text style={[styles.error, { color: theme.colors.danger }]}>{error}</Text>}

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            style={[styles.categoryButton, { borderRadius: theme.radius.pill, backgroundColor: theme.colors.primaryLight }, cat === category && { backgroundColor: theme.colors.primary }]}
          >
            <Text
              style={[styles.categoryText, cat === category ? styles.activeText : inactiveTextStyle]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={[styles.input, styles.noteInput, isCompactAndroid && styles.inputCompact, { borderColor: theme.colors.divider, borderRadius: theme.radius.lg, color: theme.colors.textPrimary }]}
        placeholder="Note (optional)"
        placeholderTextColor={theme.colors.textSecondary}
        value={note}
        onChangeText={setNote}
      />

      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Frequency</Text>
      <View style={styles.frequencyRow}>
        {(['daily', 'weekly', 'monthly'] as RecurrenceFrequency[]).map((freq) => (
          <TouchableOpacity
            key={freq}
            onPress={() => setFrequency(freq)}
            style={[styles.frequencyButton, { borderRadius: theme.radius.pill, backgroundColor: theme.colors.primaryLight }, frequency === freq && { backgroundColor: theme.colors.primary }]}
          >
            <Text
              style={[styles.frequencyText, frequency === freq ? styles.activeText : inactiveTextStyle]}
            >
              {freq.charAt(0).toUpperCase() + freq.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.dateRow, { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg }]} onPress={() => setShowStartPicker(true)}>
        <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>Start date</Text>
        <Text style={[styles.dateValue, { color: theme.colors.primaryDark }]}>{formatDate(startDate)}</Text>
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
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>End date</Text>
        <TouchableOpacity
          style={[styles.toggleButton, { borderRadius: theme.radius.pill, backgroundColor: theme.colors.primaryLight }, endDateEnabled && { backgroundColor: theme.colors.primary }]}
          onPress={() => setEndDateEnabled((prev) => !prev)}
        >
          <Text style={[styles.toggleButtonText, endDateEnabled ? styles.activeText : inactiveTextStyle]}> 
            {endDateEnabled ? 'On' : 'Off'}
          </Text>
        </TouchableOpacity>
      </View>
      {endDateEnabled && (
        <TouchableOpacity style={[styles.dateRow, { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg }]} onPress={() => setShowEndPicker(true)}>
          <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>End date</Text>
          <Text style={[styles.dateValue, { color: theme.colors.primaryDark }]}>{formatDate(endDate)}</Text>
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

      <TouchableOpacity style={[styles.saveButton, isCompactAndroid && styles.saveButtonCompact, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.lg }]} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{isEditMode ? 'Update' : 'Save'}</Text>
      </TouchableOpacity>
      {isEditMode && (
        <TouchableOpacity style={[styles.deleteButton, isCompactAndroid && styles.deleteButtonCompact, { backgroundColor: theme.colors.danger, borderRadius: theme.radius.lg }]} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Stop recurring</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  containerCompact: { padding: 12 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center', fontFamily: 'SF Pro Display' },
  titleCompact: { fontSize: 20, marginBottom: 10 },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontFamily: 'SF Pro Display',
  },
  inputCompact: {
    paddingVertical: 8,
    marginBottom: 10,
    fontSize: 14,
  },
  noteInput: { height: 80, textAlignVertical: 'top' },
  error: { marginBottom: 8, fontFamily: 'SF Pro Display' },
  label: { fontWeight: '600', marginBottom: 8, fontFamily: 'SF Pro Display' },
  typeToggle: {
    flexDirection: 'row',
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  typeButton: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  typeButtonLeft: { borderRightWidth: 1, borderRightColor: '#ddd' },
  typeButtonRight: { borderLeftWidth: 1, borderLeftColor: '#ddd' },
  typeButtonText: { fontWeight: '600', fontFamily: 'SF Pro Display' },
  activeText: { color: '#fff' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  categoryButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 0,
  },
  categoryText: { fontWeight: '600', fontFamily: 'SF Pro Display' },
  frequencyRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  frequencyButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 0,
  },
  frequencyText: { fontWeight: '600', fontSize: 12, fontFamily: 'SF Pro Display' },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  dateLabel: { fontFamily: 'SF Pro Display' },
  dateValue: { fontWeight: '600', fontFamily: 'SF Pro Display' },
  endRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  toggleButtonText: { fontWeight: '600', fontFamily: 'SF Pro Display' },
  saveButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonCompact: { paddingVertical: 10, marginTop: 2 },
  saveButtonText: { color: '#fff', fontWeight: '700', fontFamily: 'SF Pro Display' },
  deleteButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteButtonCompact: { paddingVertical: 10, marginTop: 8 },
  deleteButtonText: { color: '#fff', fontWeight: '700', fontFamily: 'SF Pro Display' },
});
