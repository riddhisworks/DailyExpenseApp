import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { RecurringExpense } from '../types/expense';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatFrequency = (frequency: string): string => {
  return frequency.charAt(0).toUpperCase() + frequency.slice(1);
};

export default function RecurringExpensesScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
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
    <View style={[styles.container, isCompactAndroid && styles.containerCompact, { backgroundColor: theme.colors.background }]}> 
      <Text style={[styles.title, isCompactAndroid && styles.titleCompact, { color: theme.colors.textPrimary }]}>Recurring Transactions</Text>
      <TouchableOpacity
        style={[styles.addButton, isCompactAndroid && styles.addButtonCompact, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill }]}
        onPress={() => (navigation as any).navigate('RecurringExpenseEditor')}
      >
        <Text style={styles.addButtonText}>+ Add recurring</Text>
      </TouchableOpacity>

      {recurringExpenses.length === 0 ? (
        <Text style={[styles.empty, isCompactAndroid && styles.emptyCompact, { color: theme.colors.textSecondary }]}>No recurring expenses yet.</Text>
      ) : (
        <FlatList
          data={recurringExpenses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isIncome = item.type === 'income';
            return (
            <View style={[styles.card, isCompactAndroid && styles.cardCompact, { backgroundColor: theme.colors.card, borderColor: theme.colors.divider, borderRadius: theme.radius.lg }, theme.shadows.subtle, isIncome && styles.cardIncome]}> 
              <View style={styles.cardHeader}>
                <View style={styles.categoryTypeRow}>
                  <Text style={[styles.category, { color: theme.colors.textPrimary }]}>{item.category}</Text>
                  <Text style={[styles.typeBadge, { color: theme.colors.primaryDark, backgroundColor: theme.colors.primaryLight }, isIncome && styles.typeBadgeIncome]}>
                    {isIncome ? '💰 Income' : '💸 Expense'}
                  </Text>
                </View>
                <Text style={[styles.amount, { color: theme.colors.primaryDark }, isIncome && { color: theme.colors.success }]}>
                  {isIncome ? '+' : ''}₹{item.amount.toFixed(2)}
                </Text>
              </View>
              {item.note ? <Text style={[styles.note, { color: theme.colors.textSecondary }]}>{item.note}</Text> : null}
              <Text style={[styles.meta, { color: theme.colors.textSecondary }]}>Frequency: {formatFrequency(item.frequency)}</Text>
              <Text style={[styles.meta, { color: theme.colors.textSecondary }]}>Start: {formatDate(item.startDate)}</Text>
              {item.endDate ? <Text style={[styles.meta, { color: theme.colors.textSecondary }]}>End: {formatDate(item.endDate)}</Text> : null}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
                  onPress={() => (navigation as any).navigate('RecurringExpenseEditor', { recurring: item })}
                >
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.colors.danger }]}
                  onPress={() => handleDelete(item)}
                >
                  <Text style={styles.actionText}>Stop</Text>
                </TouchableOpacity>
              </View>
            </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  containerCompact: { padding: 12 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12, fontFamily: 'SF Pro Display' },
  titleCompact: { fontSize: 22, marginBottom: 10 },
  addButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  addButtonCompact: { paddingVertical: 10, marginBottom: 10 },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 16, fontFamily: 'SF Pro Display' },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16, fontFamily: 'SF Pro Display' },
  emptyCompact: { marginTop: 28, fontSize: 14 },
  card: {
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  cardCompact: { padding: 10, marginBottom: 8 },
  cardIncome: { backgroundColor: '#EAF9EF', borderColor: '#7BDCA6' },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  categoryTypeRow: {
    flexDirection: 'column',
    gap: 4,
    flex: 1,
  },
  category: { fontWeight: '700', fontSize: 16, fontFamily: 'SF Pro Display' },
  typeBadge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  typeBadgeIncome: { color: '#1E8B4D', backgroundColor: '#EAF9EF' },
  amount: { fontWeight: '700', fontSize: 16, fontFamily: 'SF Pro Display' },
  note: { marginBottom: 6, fontFamily: 'SF Pro Display' },
  meta: { fontSize: 13, marginBottom: 2, fontFamily: 'SF Pro Display' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionText: { color: '#fff', fontWeight: '700', fontFamily: 'SF Pro Display' },
});
