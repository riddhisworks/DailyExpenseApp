import { useMemo } from 'react';
import { useFinanceStore } from '../../../state/useFinanceStore';

type MonthlySpendingItem = {
  id: string;
  amount: number;
  category: string;
  date: number;
  notes?: string;
  type: 'flexible' | 'commitment';
};

export function useMonthlySpending(selectedMonth: Date) {
  const flexibleSpendings = useFinanceStore((state) => state.flexibleSpendings);
  const commitments = useFinanceStore((state) => state.commitments);

  return useMemo(() => {
    const month = selectedMonth.getMonth();
    const year = selectedMonth.getFullYear();

    const isInSelectedMonth = (timestamp: number) => {
      const date = new Date(timestamp);
      return date.getMonth() === month && date.getFullYear() === year;
    };

    const monthlyFlexibleSpendings = flexibleSpendings.filter((item) =>
      isInSelectedMonth(item.date),
    );

    const monthlyCommitments = commitments.filter((item) =>
      isInSelectedMonth(item.date),
    );

    const monthlySpendings: MonthlySpendingItem[] = [
      ...monthlyFlexibleSpendings.map((item) => ({
        id: item.id,
        amount: item.amount,
        category: item.category,
        date: item.date,
        notes: item.notes,
        type: 'flexible' as const,
      })),
      ...monthlyCommitments.map((item) => ({
        id: item.id,
        amount: item.amount,
        category: item.category,
        date: item.date,
        notes: item.notes,
        type: 'commitment' as const,
      })),
    ];

    const totalSpent = monthlySpendings.reduce((sum, item) => sum + item.amount, 0);

    const categoryBreakdown = monthlySpendings.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + item.amount;
        return acc;
      },
      {},
    );

    return {
      monthlySpendings,
      totalSpent,
      categoryBreakdown,
      monthlyFlexibleSpendings,
      monthlyCommitments,
    };
  }, [commitments, flexibleSpendings, selectedMonth]);
}
