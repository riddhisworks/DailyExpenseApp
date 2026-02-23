
import React, { useRef, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Animated, LayoutAnimation, Platform, UIManager, Alert } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import DateTimePicker from '@react-native-community/datetimepicker';
import SwipeableExpenseItem from '../components/SwipeableExpenseItem';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const isSameDate = (date1: number, date2: Date): boolean => {
  const d1 = new Date(date1);
  return (
    d1.getFullYear() === date2.getFullYear() &&
    d1.getMonth() === date2.getMonth() &&
    d1.getDate() === date2.getDate()
  );
};

const formatDateHeader = (date: Date): string => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (isSameDate(date.getTime(), today)) return 'Today';
  if (isSameDate(date.getTime(), yesterday)) return 'Yesterday';
  
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric', 
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined 
  };
  return date.toLocaleDateString('en-US', options);
};

const dateKeyFromDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ExpenseItem = ({ item, onPress, onLongPress, index }: { 
  item: Expense; 
  onPress: () => void; 
  onLongPress: () => void; 
  index: number;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const isIncome = item.type === 'income';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        delay: index * 50,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        delay: index * 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, index]);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={styles.item}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={350}
        activeOpacity={0.7}
      >
        <Text style={styles.category}>{item.category}</Text>
        {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
        <Text style={[styles.amount, isIncome && styles.incomeAmount]}>
          {isIncome ? '+' : ''}₹{item.amount.toFixed(2)}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const EmptyState = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      delay: 200,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Text style={styles.empty}>No expenses yet. Tap + to add your first!</Text>
    </Animated.View>
  );
};

const FloatingAddButton = ({ onPress }: { onPress: () => void }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.9,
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
        style={styles.fab}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityLabel="Add Expense"
        activeOpacity={1}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function HomeScreen() {
  const expenses = useExpenseStore((state) => state.expenses);
  const recurringExpenses = useExpenseStore((state) => state.recurringExpenses);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const deleteRecurringOccurrence = useExpenseStore((state) => state.deleteRecurringOccurrence);
  const getRecurringExpensesForDate = useExpenseStore((state) => state.getRecurringExpensesForDate);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const totalAnim = useRef(new Animated.Value(1)).current;
  const prevTotal = useRef(0);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const recurringForDate = getRecurringExpensesForDate(selectedDate);
  const filteredExpenses = [
    ...expenses.filter((e) => isSameDate(e.createdAt, selectedDate)),
    ...recurringForDate,
  ].sort((a, b) => b.createdAt - a.createdAt);
  
  const totalIncome = filteredExpenses
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = filteredExpenses
    .filter((e) => e.type !== 'income')
    .reduce((sum, e) => sum + e.amount, 0);
  const netTotal = totalIncome - totalExpenses;

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (event.type === 'set' && date) {
      setSelectedDate(date);
    }
  };

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const today = new Date();
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    if (newDate <= today) {
      setSelectedDate(newDate);
    }
  };

  useEffect(() => {
    if (prevTotal.current !== netTotal && prevTotal.current > 0) {
      Animated.sequence([
        Animated.timing(totalAnim, {
          toValue: 1.08,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(totalAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
    prevTotal.current = netTotal;
  }, [netTotal, totalAnim]);

  const handleEdit = (item: Expense) => {
    if (item.recurringId) {
      const recurring = recurringExpenses.find((rec) => rec.id === item.recurringId);
      if (recurring) {
        (navigation as any).navigate('RecurringExpenseEditor', { recurring });
      } else {
        Alert.alert('Recurring item', 'Recurring rule not found.');
      }
      return;
    }
    navigation.navigate('AddExpense', { expense: item });
  };

  const handleDelete = (item: Expense) => {
    if (item.recurringId) {
      const dateKey = dateKeyFromDate(new Date(item.createdAt));
      Alert.alert(
        'Skip this occurrence?',
        `${item.category} - ₹${item.amount.toFixed(2)}`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Skip',
            style: 'destructive',
            onPress: () => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              deleteRecurringOccurrence(item.recurringId as string, dateKey);
            },
          },
        ]
      );
      return;
    }
    Alert.alert(
      'Delete this expense?',
      `${item.category} - ₹${item.amount.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            deleteExpense(item.id);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daily Expense Tracker</Text>
      <View style={styles.dateSelector}>
        <TouchableOpacity onPress={goToPreviousDay} style={styles.dateArrow}>
          <Text style={styles.dateArrowText}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
          <Text style={styles.dateText}>{formatDateHeader(selectedDate)}</Text>
          <Text style={styles.calendarIcon}>📅</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={goToNextDay} 
          style={[styles.dateArrow, isSameDate(selectedDate.getTime(), new Date()) && styles.dateArrowDisabled]}
          disabled={isSameDate(selectedDate.getTime(), new Date())}
        >
          <Text style={[styles.dateArrowText, isSameDate(selectedDate.getTime(), new Date()) && styles.dateArrowTextDisabled]}>›</Text>
        </TouchableOpacity>
      </View>
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
      <View style={styles.totalsContainer}>
        {totalIncome > 0 && (
          <Text style={styles.income}>Income: +₹{totalIncome.toFixed(2)}</Text>
        )}
        {totalExpenses > 0 && (
          <Text style={styles.expense}>Expenses: ₹{totalExpenses.toFixed(2)}</Text>
        )}
        <Animated.Text style={[styles.total, { transform: [{ scale: totalAnim }] }]}>
          Net: ₹{netTotal.toFixed(2)}
        </Animated.Text>
      </View>
      <FlatList
        data={filteredExpenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <SwipeableExpenseItem
            item={item}
            index={index}
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item)}
          />
        )}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={filteredExpenses.length === 0 ? { flex: 1, justifyContent: 'center' } : undefined}
      />
      <FloatingAddButton onPress={() => navigation.navigate('AddExpense' as never)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 8,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  calendarIcon: {
    fontSize: 16,
  },
  dateArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateArrowDisabled: {
    backgroundColor: '#f8f8f8',
  },
  dateArrowText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  dateArrowTextDisabled: {
    color: '#ccc',
  },
  totalsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  income: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '600',
  },
  expense: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  total: { fontSize: 16, fontWeight: 'bold', color: '#222' },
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
  incomeAmount: { color: '#34C759' },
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
