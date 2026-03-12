export type IncomeSourceType = 'salary' | 'side-income' | 'bonus';

export type IncomeEntry = {
  id: string;
  source: IncomeSourceType;
  amount: number;
  creditedOn: number;
  category: string;
  date: number;
  notes?: string;
};

export type FixedCommitment = {
  id: string;
  name?: string;
  amount: number;
  category: string;
  dueDay?: number;
  date: number;
  notes?: string;
};

export type FlexibleSpendingEntry = {
  id: string;
  amount: number;
  category: string;
  date: number;
  notes?: string;
};

export type EmiLoan = {
  id: string;
  lenderName?: string;
  principal?: number;
  outstandingPrincipal?: number;
  monthlyEmi?: number;
  totalInstallments?: number;
  paidInstallments?: number;
  amount: number;
  category: string;
  date: number;
  notes?: string;
};

export type LoanGiven = {
  id: string;
  borrowerName?: string;
  principal?: number;
  issueDate?: number;
  expectedReturnOn?: number;
  amount: number;
  category: string;
  date: number;
  notes?: string;
};

export type InvestmentAsset = {
  id: string;
  name?: string;
  type?: string;
  investedAmount?: number;
  currentValue?: number;
  amount: number;
  category: string;
  date: number;
  notes?: string;
};

export type BackupPayload = {
  data: {
    incomes: IncomeEntry[];
    commitments: FixedCommitment[];
    flexibleSpendings: FlexibleSpendingEntry[];
    emis: EmiLoan[];
    loansGiven: LoanGiven[];
    investments: InvestmentAsset[];
  };
};

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../core/storage/storage';

type FinanceState = {
  cashBalance: number;
  incomes: IncomeEntry[];
  commitments: FixedCommitment[];
  flexibleSpendings: FlexibleSpendingEntry[];
  emis: EmiLoan[];
  loansGiven: LoanGiven[];
  investments: InvestmentAsset[];

  addIncome: (entry: IncomeEntry) => void;
  updateIncome: (id: string, patch: Partial<IncomeEntry>) => void;
  deleteIncome: (id: string) => void;

  addCommitment: (entry: FixedCommitment) => void;
  updateCommitment: (id: string, patch: Partial<FixedCommitment>) => void;
  deleteCommitment: (id: string) => void;

  addFlexibleSpending: (entry: FlexibleSpendingEntry) => void;
  updateFlexibleSpending: (
    id: string,
    patch: Partial<FlexibleSpendingEntry>,
  ) => void;
  deleteFlexibleSpending: (id: string) => void;

  addEmiLoan: (entry: EmiLoan) => void;
  updateEmiLoan: (id: string, patch: Partial<EmiLoan>) => void;
  deleteEmiLoan: (id: string) => void;

  addLoanGiven: (entry: LoanGiven) => void;
  updateLoanGiven: (id: string, patch: Partial<LoanGiven>) => void;
  deleteLoanGiven: (id: string) => void;

  addInvestment: (entry: InvestmentAsset) => void;
  updateInvestment: (id: string, patch: Partial<InvestmentAsset>) => void;
  deleteInvestment: (id: string) => void;

  restoreFromBackup: (payload: BackupPayload['data']) => void;
};

export const useFinanceStore = create<FinanceState>()(
  persist(
    set => ({
      cashBalance: 0,
      incomes: [],
      commitments: [],
      flexibleSpendings: [],
      emis: [],
      loansGiven: [],
      investments: [],

      addIncome: entry => set(s => ({ incomes: [...s.incomes, entry] })),
      updateIncome: (id, patch) =>
        set(s => ({
          incomes: s.incomes.map(e => (e.id === id ? { ...e, ...patch } : e)),
        })),
      deleteIncome: id =>
        set(s => ({ incomes: s.incomes.filter(e => e.id !== id) })),

      addCommitment: entry =>
        set(s => ({ commitments: [...s.commitments, entry] })),
      updateCommitment: (id, patch) =>
        set(s => ({
          commitments: s.commitments.map(e =>
            e.id === id ? { ...e, ...patch } : e,
          ),
        })),
      deleteCommitment: id =>
        set(s => ({ commitments: s.commitments.filter(e => e.id !== id) })),

      addFlexibleSpending: entry =>
        set(s => ({ flexibleSpendings: [...s.flexibleSpendings, entry] })),
      updateFlexibleSpending: (id, patch) =>
        set(s => ({
          flexibleSpendings: s.flexibleSpendings.map(e =>
            e.id === id ? { ...e, ...patch } : e,
          ),
        })),
      deleteFlexibleSpending: id =>
        set(s => ({
          flexibleSpendings: s.flexibleSpendings.filter(e => e.id !== id),
        })),

      addEmiLoan: entry => set(s => ({ emis: [...s.emis, entry] })),
      updateEmiLoan: (id, patch) =>
        set(s => ({
          emis: s.emis.map(e => (e.id === id ? { ...e, ...patch } : e)),
        })),
      deleteEmiLoan: id =>
        set(s => ({ emis: s.emis.filter(e => e.id !== id) })),

      addLoanGiven: entry =>
        set(s => ({ loansGiven: [...s.loansGiven, entry] })),
      updateLoanGiven: (id, patch) =>
        set(s => ({
          loansGiven: s.loansGiven.map(e =>
            e.id === id ? { ...e, ...patch } : e,
          ),
        })),
      deleteLoanGiven: id =>
        set(s => ({ loansGiven: s.loansGiven.filter(e => e.id !== id) })),

      addInvestment: entry =>
        set(s => ({ investments: [...s.investments, entry] })),
      updateInvestment: (id, patch) =>
        set(s => ({
          investments: s.investments.map(e =>
            e.id === id ? { ...e, ...patch } : e,
          ),
        })),
      deleteInvestment: id =>
        set(s => ({ investments: s.investments.filter(e => e.id !== id) })),

      restoreFromBackup: payload =>
        set(() => ({
          incomes: payload.incomes,
          commitments: payload.commitments,
          flexibleSpendings: payload.flexibleSpendings,
          emis: payload.emis,
          loansGiven: payload.loansGiven,
          investments: payload.investments,
        })),
    }),
    {
      name: 'spendary-finance-v3',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
