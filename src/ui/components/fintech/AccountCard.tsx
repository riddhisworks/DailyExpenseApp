import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../../theme/theme';

type Props = {
  theme: AppTheme;
  accountName: string;
  accountType: string;
  balance: number;
};

export default function AccountCard({ theme, accountName, accountType, balance }: Props) {
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
      <View>
        <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{accountName}</Text>
        <Text style={[styles.type, { color: theme.colors.textSecondary }]}>{accountType}</Text>
      </View>
      <Text style={[styles.balance, { color: theme.colors.textPrimary }]}>₹{balance.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  type: {
    fontSize: 13,
    fontWeight: '400',
  },
  balance: {
    fontSize: 20,
    fontWeight: '700',
  },
});
