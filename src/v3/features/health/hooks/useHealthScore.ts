import { useMemo } from 'react';
import { useFinanceStore } from '../../../state/useFinanceStore';
import {
  calculateDebtToIncome,
  calculateInvestmentConsistency,
  calculateLiquidity,
  calculateOverallScore,
  calculateSavingsRatio,
} from '../services/healthScoreService';

export function useHealthScore() {
  const incomes = useFinanceStore((state) => state.incomes);
  const flexibleSpendings = useFinanceStore((state) => state.flexibleSpendings);
  const commitments = useFinanceStore((state) => state.commitments);
  const emis = useFinanceStore((state) => state.emis);
  const investments = useFinanceStore((state) => state.investments);

  return useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();

    const isCurrentMonth = (timestamp: number) => {
      const date = new Date(timestamp);
      return date.getMonth() === month && date.getFullYear() === year;
    };

    const monthlyIncome = incomes
      .filter((item) => isCurrentMonth(item.creditedOn ?? item.date))
      .reduce((sum, item) => sum + item.amount, 0);

    const monthlySpending =
      flexibleSpendings
        .filter((item) => isCurrentMonth(item.date))
        .reduce((sum, item) => sum + item.amount, 0) +
      commitments
        .filter((item) => isCurrentMonth(item.date))
        .reduce((sum, item) => sum + item.amount, 0);

    const monthlyEMI = emis
      .filter((item) => isCurrentMonth(item.date))
      .reduce((sum, item) => sum + item.amount, 0);

    const totalInvestments = investments.reduce((sum, item) => {
      const currentValue = (item as { currentValue?: number }).currentValue;
      return sum + (currentValue ?? item.amount);
    }, 0);

    const monthsWithInvestments = new Set(
      investments.map((item) => {
        const date = new Date(item.date);
        return `${date.getFullYear()}-${date.getMonth()}`;
      }),
    ).size;

    const savingsRatio = calculateSavingsRatio(monthlyIncome, monthlySpending);
    const debtToIncome = calculateDebtToIncome(monthlyEMI, monthlyIncome);
    const liquidity = calculateLiquidity(totalInvestments, monthlySpending + monthlyEMI);
    const investmentConsistency = calculateInvestmentConsistency(monthsWithInvestments);

    const overallScore = calculateOverallScore({
      savingsRatio,
      debtToIncome,
      liquidity,
      investmentConsistency,
    });

    return {
      monthlyIncome,
      monthlySpending,
      monthlyEMI,
      totalInvestments,
      overallScore,
      savingsRatio,
      debtToIncome,
      liquidity,
      investmentConsistency,
    };
  }, [commitments, emis, flexibleSpendings, incomes, investments]);
}
