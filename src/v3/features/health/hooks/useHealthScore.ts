import { useMemo } from 'react';
import { useFinanceStore } from '../../../state/useFinanceStore';
import {
  calculateOverallScore,
  calculateSavingsRatio,
  calculateDebtToIncome,
  calculateInvestmentConsistency,
  calculateLiquidity,
  getHealthMetricsSnapshot,
} from '../../../domain/services/health-score.service';

export function useHealthScore() {
  const cashBalance = useFinanceStore((state) => state.cashBalance);
  const incomes = useFinanceStore((state) => state.incomes);
  const flexibleSpendings = useFinanceStore((state) => state.flexibleSpendings);
  const commitments = useFinanceStore((state) => state.commitments);
  const emis = useFinanceStore((state) => state.emis);
  const investments = useFinanceStore((state) => state.investments);

  return useMemo(() => {
    const state = {
      cashBalance,
      incomes,
      flexibleSpendings,
      commitments,
      emis,
      investments,
    };

    const { monthlyIncome, monthlySpending, monthlyEmi, monthlyInvestment } =
      getHealthMetricsSnapshot(state);

    const savingsRatio = calculateSavingsRatio(state);
    const debtToIncome = calculateDebtToIncome(state);
    const liquidity = calculateLiquidity(state);
    const investmentConsistency = calculateInvestmentConsistency(state);
    const overallScore = calculateOverallScore(state);

    return {
      monthlyIncome,
      monthlySpending,
      monthlyEMI: monthlyEmi,
      totalInvestments: monthlyInvestment,
      overallScore,
      savingsRatio,
      debtToIncome,
      liquidity,
      investmentConsistency,
    };
  }, [cashBalance, commitments, emis, flexibleSpendings, incomes, investments]);
}
