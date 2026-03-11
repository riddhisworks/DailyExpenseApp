const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export function calculateSavingsRatio(monthlyIncome: number, monthlySpending: number): number {
  if (monthlyIncome <= 0) {
    return 0;
  }

  const ratio = ((monthlyIncome - monthlySpending) / monthlyIncome) * 100;
  return clamp(ratio);
}

export function calculateDebtToIncome(monthlyDebt: number, monthlyIncome: number): number {
  if (monthlyIncome <= 0) {
    return 0;
  }

  const debtRatio = (monthlyDebt / monthlyIncome) * 100;
  return clamp(100 - debtRatio);
}

export function calculateLiquidity(totalInvestments: number, monthlyOutflow: number): number {
  if (monthlyOutflow <= 0) {
    return 100;
  }

  const monthsCovered = totalInvestments / monthlyOutflow;
  const score = (monthsCovered / 6) * 100;
  return clamp(score);
}

export function calculateInvestmentConsistency(monthsWithInvestments: number): number {
  const score = (monthsWithInvestments / 6) * 100;
  return clamp(score);
}

export function calculateOverallScore(metrics: {
  savingsRatio: number;
  debtToIncome: number;
  liquidity: number;
  investmentConsistency: number;
}): number {
  const average =
    (metrics.savingsRatio +
      metrics.debtToIncome +
      metrics.liquidity +
      metrics.investmentConsistency) /
    4;

  return clamp(average);
}
