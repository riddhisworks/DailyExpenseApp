
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Animated, Platform, Alert, useColorScheme } from 'react-native';
import { StyleProp, ViewStyle } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Expense, RecurrenceFrequency, TransactionType } from '../types/expense';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

const SaveButton = ({
  onPress,
  disabled,
  isEditMode,
  buttonStyle,
}: {
  onPress: () => void;
  disabled: boolean;
  isEditMode: boolean;
  buttonStyle?: StyleProp<ViewStyle>;
}) => {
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
        style={[styles.saveButton, buttonStyle, disabled && styles.saveButtonDisabled]}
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

const DeleteButton = ({ onPress, isEditMode, buttonStyle }: { onPress: () => void; isEditMode: boolean; buttonStyle?: StyleProp<ViewStyle> }) => {
  if (!isEditMode) return null;
  return (
    <TouchableOpacity style={[styles.deleteButton, buttonStyle]} onPress={onPress}>
      <Text style={styles.deleteButtonText}>Delete</Text>
    </TouchableOpacity>
  );
};

export default function AddExpenseScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
  const addExpense = useExpenseStore((state) => state.addExpense);
  const addRecurringExpense = useExpenseStore((state) => state.addRecurringExpense);
  const updateExpense = useExpenseStore((state) => state.updateExpense);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const getCategoriesByType = useExpenseStore((state) => state.getCategoriesByType);
  const lastCategory = useExpenseStore((state) => state.lastCategory);
  const setLastCategory = useExpenseStore((state) => state.setLastCategory);
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'AddExpense'>>();
  
  const editingExpense = route.params?.expense;
  const isEditMode = !!editingExpense;

  const [transactionType, setTransactionType] = useState<TransactionType>(editingExpense?.type || 'expense');
  const dynamicCategories = useMemo(
    () => getCategoriesByType(transactionType).map(c => c.name),
    [getCategoriesByType, transactionType]
  );
  const categories = useMemo(
    () => (dynamicCategories.length > 0 ? dynamicCategories : ['Other']),
    [dynamicCategories]
  );
  const [amount, setAmount] = useState(editingExpense?.amount.toString() || '');
  const [category, setCategory] = useState(editingExpense?.category || lastCategory || categories[0]);
  const [note, setNote] = useState(editingExpense?.note || '');
  const [selectedDate, setSelectedDate] = useState<Date>(editingExpense ? new Date(editingExpense.createdAt) : new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrence, setRecurrence] = useState<RecurrenceFrequency>('monthly');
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
  }, [lastCategory, categories]);

  useEffect(() => {
    if (!categories.includes(category)) {
      setCategory(categories[0]);
    }
  }, [transactionType, categories, category]);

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
    outputRange: [theme.colors.divider, theme.colors.primary],
  });
  const inactiveTabTextColor = { color: theme.colors.textSecondary };
  const inactiveTextColor = { color: theme.colors.textPrimary };

  const formatDate = (date: Date): string => {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    if (isToday) return 'Today';
    
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (event.type === 'set' && date) {
      setSelectedDate(date);
    }
  };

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
      await updateExpense(editingExpense.id, {
        amount: amt,
        category,
        note: note.trim() ? note : undefined,
        type: transactionType,
      });
    } else {
      const timestamp = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        new Date().getHours(),
        new Date().getMinutes(),
        new Date().getSeconds()
      ).getTime();
      
      const recurringId = isRecurring ? `rec_${Date.now()}` : undefined;
      const expense: Expense = {
        id: Date.now().toString(),
        amount: amt,
        category,
        note: note.trim() ? note : undefined,
        createdAt: timestamp,
        source: isRecurring ? 'recurring' : 'manual',
        recurringId,
        type: transactionType,
      };
      await addExpense(expense);

      if (isRecurring && recurringId) {
        const recurringStartDate = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate()
        ).getTime();
        await addRecurringExpense({
          id: recurringId,
          amount: amt,
          category,
          note: note.trim() ? note : undefined,
          startDate: recurringStartDate,
          frequency: recurrence,
          type: transactionType,
        });
      }
    }
    
    await setLastCategory(category);
    setSaving(false);
    navigation.goBack();
  };

  const handleDelete = async () => {
    if (!editingExpense) return;
    Alert.alert(
      'Delete this expense?',
      `${editingExpense.category} - ₹${editingExpense.amount.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteExpense(editingExpense.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, isCompactAndroid && styles.containerCompact, { backgroundColor: theme.colors.background }]}> 
      <Text style={[styles.title, isCompactAndroid && styles.titleCompact, { color: theme.colors.textPrimary }]}>{isEditMode ? 'Edit Transaction' : 'Add Transaction'}</Text>
      <View style={[styles.typeToggle, { borderRadius: theme.radius.lg, borderColor: theme.colors.divider }]}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            styles.typeButtonLeft,
            { backgroundColor: theme.colors.primaryLight },
            transactionType === 'expense' && { backgroundColor: theme.colors.primary },
          ]}
          onPress={() => setTransactionType('expense')}
          disabled={saving}
        >
          <Text
            style={[
              styles.typeButtonText,
              { color: theme.colors.textSecondary },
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
            { backgroundColor: theme.colors.primaryLight },
            transactionType === 'income' && { backgroundColor: theme.colors.success },
          ]}
          onPress={() => setTransactionType('income')}
          disabled={saving}
        >
          <Text
            style={[
              styles.typeButtonText,
              inactiveTabTextColor,
              transactionType === 'income' && styles.typeButtonTextActive,
            ]}
          >
            Income
          </Text>
        </TouchableOpacity>
      </View>
      <Animated.View style={[styles.inputContainer, isCompactAndroid && styles.inputContainerCompact, { borderColor }]}> 
        <TextInput
          ref={amountRef}
          style={[styles.input, { color: theme.colors.textPrimary }]}
          placeholder="Amount"
          placeholderTextColor={theme.colors.textSecondary}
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
      {error && <Text style={[styles.error, { color: theme.colors.danger }]}>{error}</Text>}
      <TouchableOpacity 
        style={[styles.dateRow, isCompactAndroid && styles.dateRowCompact, { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg }]} 
        onPress={() => setShowDatePicker(true)}
        disabled={saving}
      >
        <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>Date</Text>
        <Text style={[styles.dateValue, { color: theme.colors.primaryDark }]}>{formatDate(selectedDate)}</Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
      <View style={[styles.recurringRow, isCompactAndroid && styles.recurringRowCompact]}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Recurring</Text>
        <TouchableOpacity
          style={[styles.toggleButton, { borderRadius: theme.radius.pill, backgroundColor: theme.colors.primaryLight }, isRecurring && { backgroundColor: theme.colors.primary }]}
          onPress={() => setIsRecurring((prev) => !prev)}
          disabled={saving || isEditMode}
        >
          <Text style={[styles.toggleButtonText, isRecurring ? styles.typeButtonTextActive : inactiveTextColor]}>
            {isRecurring ? 'On' : 'Off'}
          </Text>
        </TouchableOpacity>
      </View>
      {isRecurring && !isEditMode && (
        <View style={styles.frequencyRow}>
          {(['daily', 'weekly', 'monthly'] as RecurrenceFrequency[]).map((freq) => (
            <TouchableOpacity
              key={freq}
              onPress={() => setRecurrence(freq)}
              disabled={saving}
              style={[
                styles.frequencyButton,
                { borderRadius: theme.radius.pill, backgroundColor: theme.colors.primaryLight },
                recurrence === freq && { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.frequencyText,
                  recurrence === freq ? styles.typeButtonTextActive : inactiveTextColor,
                ]}
              >
                {freq.charAt(0).toUpperCase() + freq.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            disabled={saving}
            style={[
              styles.categoryButton,
              { borderRadius: theme.radius.pill, borderColor: theme.colors.divider, backgroundColor: theme.colors.primaryLight },
              cat === category && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
            ]}
          >
            <Text
              style={[
                styles.categoryButtonText,
                { color: theme.colors.textPrimary },
                cat === category && styles.categoryButtonTextSelected,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={[styles.input, isCompactAndroid && styles.inputCompact, styles.borderedInput, { borderColor: theme.colors.divider, borderRadius: theme.radius.lg, color: theme.colors.textPrimary }]}
        placeholder="Note (optional)"
        placeholderTextColor={theme.colors.textSecondary}
        value={note}
        onChangeText={setNote}
        editable={!saving}
      />
      <SaveButton
        onPress={handleSubmit}
        disabled={saving}
        isEditMode={isEditMode}
        buttonStyle={{ backgroundColor: saving ? theme.colors.divider : theme.colors.primary, borderRadius: theme.radius.lg }}
      />
      <DeleteButton
        onPress={handleDelete}
        isEditMode={isEditMode}
        buttonStyle={{ backgroundColor: theme.colors.danger, borderRadius: theme.radius.lg }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  containerCompact: { padding: 12 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', fontFamily: 'SF Pro Display' },
  titleCompact: { fontSize: 21, marginBottom: 12 },
  typeToggle: {
    flexDirection: 'row',
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  typeButtonLeft: {
    borderRightWidth: 0.5,
    borderRightColor: '#e0e0e0',
  },
  typeButtonRight: {
    borderLeftWidth: 0.5,
    borderLeftColor: '#e0e0e0',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'SF Pro Display',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  inputContainer: {
    borderWidth: 2,
    borderRadius: 6,
    marginBottom: 12,
  },
  inputContainerCompact: { marginBottom: 10 },
  input: { 
    padding: 10,
    fontSize: 16,
    fontFamily: 'SF Pro Display',
  },
  inputCompact: { paddingVertical: 8, fontSize: 14 },
  borderedInput: {
    borderWidth: 1,
  },
  recurringRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recurringRowCompact: { marginBottom: 10 },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  toggleButtonText: {
    fontWeight: '600',
    fontFamily: 'SF Pro Display',
  },
  frequencyRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  frequencyButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  frequencyText: {
    fontWeight: '600',
    fontSize: 12,
    fontFamily: 'SF Pro Display',
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  dateRowCompact: { paddingVertical: 10, paddingHorizontal: 12, marginBottom: 10 },
  dateLabel: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'SF Pro Display',
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'SF Pro Display',
  },
  label: { fontWeight: 'bold', marginBottom: 8, fontFamily: 'SF Pro Display' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12, gap: 8 },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'SF Pro Display',
  },
  categoryButtonTextSelected: {
    color: '#fff',
  },
  saveButton: {
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'SF Pro Display',
  },
  deleteButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'SF Pro Display',
  },
  error: { marginBottom: 8, textAlign: 'center', fontFamily: 'SF Pro Display' },
});
