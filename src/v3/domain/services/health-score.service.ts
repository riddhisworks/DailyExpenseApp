import type {
  EmiLoan,
  FixedCommitment,
  FlexibleSpendingEntry,
  IncomeEntry,
  InvestmentAsset,
} from '../models/financial';

export type HealthScoreState = {
  cashBalance: number;
  incomes: IncomeEntry[];
  flexibleSpendings: FlexibleSpendingEntry[];
  commitments: FixedCommitment[];
  emis: EmiLoan[];
  investments: InvestmentAsset[];
};

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const isCurrentMonth = (timestamp: number, now = new Date()) => {
  const date = new Date(timestamp);
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
};

const getMonthlyIncome = (state: HealthScoreState) =>
  state.incomes
    .filter((item) => isCurrentMonth(item.creditedOn ?? item.date))
    .reduce((sum, item) => sum + item.amount, 0);

const getMonthlySpending = (state: HealthScoreState) =>
  state.flexibleSpendings
    .filter((item) => isCurrentMonth(item.date))
    .reduce((sum, item) => sum + item.amount, 0) +
  state.commitments
    .filter((item) => isCurrentMonth(item.date))
    .reduce((sum, item) => sum + item.amount, 0);

const getMonthlyEmi = (state: HealthScoreState) =>
  state.emis
    .filter((item) => isCurrentMonth(item.date))
    .reduce((sum, item) => sum + item.amount, 0);

const getMonthlyInvestment = (state: HealthScoreState) =>
  state.investments
    .filter((item) => isCurrentMonth(item.date))
    .reduce((sum, item) => {
      const investedAmount = (item as InvestmentAsset & { investedAmount?: number }).investedAmount;
      return sum + (typeof investedAmount === 'number' ? investedAmount : item.amount);
    }, 0);

export function calculateSavingsRatio(state: HealthScoreState): number {
  const income = getMonthlyIncome(state);
  const spending = getMonthlySpending(state);
  if (income <= 0) {
    return 0;
  }
  const savings = income - spending;
  return clamp((savings / income) * 100);
}

export function calculateDebtToIncome(state: HealthScoreState): number {
  const income = getMonthlyIncome(state);
  const monthlyEmi = getMonthlyEmi(state);
  if (income <= 0) {
    return 0;
  }
  const ratio = (monthlyEmi / income) * 100;
  return clamp(100 - ratio);
}

export function calculateLiquidity(state: HealthScoreState): number {
  const spending = getMonthlySpending(state);
  if (spending <= 0) {
    return 100;
  }
  const monthsCovered = state.cashBalance / spending;
  return clamp((monthsCovered / 6) * 100);
}

export function calculateInvestmentConsistency(state: HealthScoreState): number {
  const income = getMonthlyIncome(state);
  if (income <= 0) {
    return 0;
  }
  const monthlyInvestment = getMonthlyInvestment(state);
  const ratio = (monthlyInvestment / income) * 100;
  return clamp((ratio / 20) * 100);
}

export function calculateOverallScore(state: HealthScoreState): number {
  const scores = [
    calculateSavingsRatio(state),
    calculateDebtToIncome(state),
    calculateLiquidity(state),
    calculateInvestmentConsistency(state),
  ];

  return clamp(scores.reduce((sum, value) => sum + value, 0) / scores.length);
}

export function getHealthMetricsSnapshot(state: HealthScoreState) {
  return {
    monthlyIncome: getMonthlyIncome(state),
    monthlySpending: getMonthlySpending(state),
    monthlyEmi: getMonthlyEmi(state),
    monthlyInvestment: getMonthlyInvestment(state),
  };
}
