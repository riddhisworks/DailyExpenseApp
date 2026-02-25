import { Expense } from '../../types/expense';

export type MonthlySummary = {
  income: number;
  expense: number;
  savings: number;
};

export type CategoryBreakdownItem = {
  category: string;
  amount: number;
  percentage: number;
};

export type TrendPoint = {
  label: string;
  income: number;
  expense: number;
  savings: number;
};

export const getMonthRange = (date: Date) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1).getTime();
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59).getTime();
  return { start, end };
};

export const formatMonthLabel = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = { month: 'short' };
  return date.toLocaleDateString('en-US', options);
};

export const getMonthlySummary = (transactions: Expense[]): MonthlySummary => {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type !== 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  return { income, expense, savings: income - expense };
};

export const getCategoryBreakdown = (transactions: Expense[]): CategoryBreakdownItem[] => {
  const expenseTx = transactions.filter((t) => t.type !== 'income');
  const total = expenseTx.reduce((sum, t) => sum + t.amount, 0);
  const totals: Record<string, number> = {};

  expenseTx.forEach((t) => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });

  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
};

export const getTopCategory = (breakdown: CategoryBreakdownItem[]) => {
  return breakdown.length > 0 ? breakdown[0] : null;
};

export const getMonthOverMonth = (current: MonthlySummary, previous: MonthlySummary) => {
  const calc = (cur: number, prev: number) => {
    if (prev === 0) return null;
    return ((cur - prev) / prev) * 100;
  };
  return {
    incomePct: calc(current.income, previous.income),
    expensePct: calc(current.expense, previous.expense),
    savingsPct: calc(current.savings, previous.savings),
  };
};

export const buildTrend = (points: TrendPoint[]): TrendPoint[] => {
  return points;
};
