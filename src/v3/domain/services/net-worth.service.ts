import type {
  EmiLoan,
  InvestmentAsset,
  LoanGiven,
} from '../models/financial';

export type NetWorthState = {
  cashBalance: number;
  investments: InvestmentAsset[];
  emis: EmiLoan[];
  loansGiven: LoanGiven[];
};

const toNumber = (value: unknown, fallback = 0) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

export function calculateAssets(state: NetWorthState): number {
  const investmentsTotal = state.investments.reduce((sum, item) => {
    const currentValue = toNumber((item as InvestmentAsset & { currentValue?: number }).currentValue);
    return sum + (currentValue || toNumber(item.amount));
  }, 0);

  return investmentsTotal + toNumber(state.cashBalance);
}

export function calculateLiabilities(state: NetWorthState): number {
  const emiOutstanding = state.emis.reduce((sum, item) => {
    const outstandingPrincipal = toNumber(
      (item as EmiLoan & { outstandingPrincipal?: number }).outstandingPrincipal,
    );
    const principal = toNumber((item as EmiLoan & { principal?: number }).principal);
    return sum + (outstandingPrincipal || principal || toNumber(item.amount));
  }, 0);

  const loansOutstanding = state.loansGiven.reduce((sum, item) => {
    const principal = toNumber((item as LoanGiven & { principal?: number }).principal);
    return sum + (principal || toNumber(item.amount));
  }, 0);

  return emiOutstanding + loansOutstanding;
}

export function calculateNetWorth(state: NetWorthState) {
  const assets = calculateAssets(state);
  const liabilities = calculateLiabilities(state);

  return {
    assets,
    liabilities,
    netWorth: assets - liabilities,
  };
}

export function calculateInvestmentGain(item: InvestmentAsset) {
  const investedAmount = toNumber((item as InvestmentAsset & { investedAmount?: number }).investedAmount);
  const currentValue = toNumber((item as InvestmentAsset & { currentValue?: number }).currentValue);

  const resolvedInvested = investedAmount || toNumber(item.amount);
  const resolvedCurrent = currentValue || toNumber(item.amount);

  return {
    investedAmount: resolvedInvested,
    currentValue: resolvedCurrent,
    gain: resolvedCurrent - resolvedInvested,
  };
}

export function calculateEmiProgress(item: EmiLoan) {
  const totalInstallments = toNumber((item as EmiLoan & { totalInstallments?: number }).totalInstallments);
  const paidInstallments = toNumber((item as EmiLoan & { paidInstallments?: number }).paidInstallments);

  if (totalInstallments <= 0) {
    return {
      paidInstallments: 0,
      totalInstallments: 0,
      progress: 0,
    };
  }

  const boundedPaid = Math.max(0, Math.min(totalInstallments, paidInstallments));

  return {
    paidInstallments: boundedPaid,
    totalInstallments,
    progress: boundedPaid / totalInstallments,
  };
}

export function isLoanOverdue(item: LoanGiven, now = Date.now()): boolean {
  const expectedReturnOn = toNumber((item as LoanGiven & { expectedReturnOn?: number }).expectedReturnOn);
  if (!expectedReturnOn) {
    return false;
  }
  return expectedReturnOn < now;
}
