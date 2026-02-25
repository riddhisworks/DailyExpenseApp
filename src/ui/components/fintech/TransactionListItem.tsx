import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Expense } from '../../../types/expense';
import { AppTheme } from '../../theme/theme';

type Props = {
  theme: AppTheme;
  item: Expense;
  onPress?: () => void;
};

const formatCurrency = (amount: number, type?: Expense['type']) =>
  `${type === 'income' ? '+' : '-'}₹${amount.toFixed(2)}`;

export default function TransactionListItem({ theme, item, onPress }: Props) {
  const isIncome = item.type === 'income';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          borderBottomColor: theme.colors.divider,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <View style={styles.left}>
        <Text style={[styles.category, { color: theme.colors.textPrimary }]}>{item.category}</Text>
        <Text style={[styles.note, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {item.note || 'No note'}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: isIncome ? theme.colors.success : theme.colors.textPrimary },
        ]}
      >
        {formatCurrency(item.amount, item.type)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  left: {
    flex: 1,
    marginRight: 10,
  },
  category: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  note: {
    fontSize: 13,
    fontWeight: '400',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
});
