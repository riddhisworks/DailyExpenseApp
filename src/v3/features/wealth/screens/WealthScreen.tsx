import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import ScreenContainer from '../../../components/ScreenContainer';
import { useTheme } from '../../../core/theme/ThemeProvider';
import { useFinanceStore } from '../../../state/useFinanceStore';
import type { EmiLoan, InvestmentAsset, LoanGiven } from '../../../domain/models/financial';
import NetWorthCard from '../components/NetWorthCard';
import InvestmentItem from '../components/InvestmentItem';
import EmiItem from '../components/EmiItem';
import LoanItem from '../components/LoanItem';
import {
  calculateEmiProgress,
  calculateInvestmentGain,
  calculateNetWorth,
  isLoanOverdue,
} from '../../../domain/services/net-worth.service';

export default function WealthScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const cashBalance = useFinanceStore((state) => state.cashBalance);
  const investments = useFinanceStore((state) => state.investments);
  const emis = useFinanceStore((state) => state.emis);
  const loansGiven = useFinanceStore((state) => state.loansGiven);

  const netWorthData = useMemo(
    () =>
      calculateNetWorth({
        cashBalance,
        investments,
        emis,
        loansGiven,
      }),
    [cashBalance, emis, investments, loansGiven],
  );

  const formatDate = (value: number) =>
    new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <ScreenContainer>
      <FlatList
        data={[{ id: 'content' }]}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        renderItem={() => (
          <View style={styles.stack}>
            <NetWorthCard
              netWorth={netWorthData.netWorth}
              assets={netWorthData.assets}
              liabilities={netWorthData.liabilities}
            />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Investments</Text>
                <Pressable style={styles.plusButton} onPress={() => console.log('Add Investment')}>
                  <Text style={styles.plusButtonText}>+</Text>
                </Pressable>
              </View>

              <FlatList
                data={investments}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                contentContainerStyle={styles.sectionList}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No investments tracked yet</Text>
                }
                renderItem={({ item }: { item: InvestmentAsset }) => {
                  const gainData = calculateInvestmentGain(item);
                  return (
                    <InvestmentItem
                      name={item.name || item.category}
                      type={item.type || item.category}
                      currentValue={gainData.currentValue}
                      gain={gainData.gain}
                    />
                  );
                }}
              />
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Active EMIs</Text>
                <Pressable style={styles.plusButton} onPress={() => console.log('Add EMI')}>
                  <Text style={styles.plusButtonText}>+</Text>
                </Pressable>
              </View>

              <FlatList
                data={emis}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                contentContainerStyle={styles.sectionList}
                ListEmptyComponent={<Text style={styles.emptyText}>No active EMIs yet</Text>}
                renderItem={({ item }: { item: EmiLoan }) => {
                  const emiProgress = calculateEmiProgress(item);
                  return (
                    <EmiItem
                      lenderName={item.lenderName || item.category}
                      monthlyAmount={item.monthlyEmi || item.amount}
                      paidInstallments={emiProgress.paidInstallments}
                      totalInstallments={emiProgress.totalInstallments}
                      progress={emiProgress.progress}
                    />
                  );
                }}
              />
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Loans Given</Text>
                <Pressable style={styles.plusButton} onPress={() => console.log('Add Loan Given')}>
                  <Text style={styles.plusButtonText}>+</Text>
                </Pressable>
              </View>

              <FlatList
                data={loansGiven}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                contentContainerStyle={styles.sectionList}
                ListEmptyComponent={<Text style={styles.emptyText}>No loans tracked yet</Text>}
                renderItem={({ item }: { item: LoanGiven }) => {
                  const principal = item.principal || item.amount;
                  const issueDate = item.issueDate || item.date;
                  const expectedReturnOn = item.expectedReturnOn || item.date;
                  return (
                    <LoanItem
                      borrowerName={item.borrowerName || item.category}
                      principal={principal}
                      issueDate={formatDate(issueDate)}
                      expectedReturnDate={formatDate(expectedReturnOn)}
                      overdue={isLoanOverdue(item)}
                    />
                  );
                }}
              />
            </View>
          </View>
        )}
      />
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    content: {
      padding: theme.spacing.md,
      paddingBottom: theme.spacing.xxl,
    },
    stack: {
      gap: theme.spacing.md,
    },
    section: {
      gap: theme.spacing.sm,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      color: theme.colors.textPrimary,
      ...theme.typography.sectionTitle,
    },
    plusButton: {
      width: 28,
      height: 28,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    plusButtonText: {
      color: theme.colors.primary,
      ...theme.typography.sectionTitle,
      lineHeight: theme.font.lg,
    },
    sectionList: {
      gap: theme.spacing.sm,
    },
    emptyText: {
      color: theme.colors.textSecondary,
      ...theme.typography.body,
      textAlign: 'center',
      paddingVertical: theme.spacing.md,
    },
  });
