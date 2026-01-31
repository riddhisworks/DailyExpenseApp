
import React, { useRef, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Animated, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Expense } from '../types/expense';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}


// Calculate start of today for filtering
const today = new Date();
const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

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
  }, []);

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
  }, []);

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
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const totalAnim = useRef(new Animated.Value(1)).current;
  const prevTotal = useRef(0);

  const todayExpenses = expenses
    .filter((e) => e.createdAt >= startOfDay)
    .sort((a, b) => b.createdAt - a.createdAt);
  const totalToday = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  useEffect(() => {
    if (prevTotal.current !== totalToday && prevTotal.current > 0) {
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
    prevTotal.current = totalToday;
  }, [totalToday]);

  const handlePress = (item: Expense) => {
    navigation.navigate('AddExpense', { expense: item });
  };

  const handleLongPress = (item: Expense) => {
    Alert.alert(
      'Delete this expense?',
      undefined,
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
      <Animated.Text style={[styles.total, { transform: [{ scale: totalAnim }] }]}>
        Total Spent Today: ₹{totalToday.toFixed(2)}
      </Animated.Text>
      <FlatList
        data={todayExpenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ExpenseItem
            item={item}
            index={index}
            onPress={() => handlePress(item)}
            onLongPress={() => handleLongPress(item)}
          />
        )}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={todayExpenses.length === 0 ? { flex: 1, justifyContent: 'center' } : undefined}
      />
      <FloatingAddButton onPress={() => navigation.navigate('AddExpense' as never)} />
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
