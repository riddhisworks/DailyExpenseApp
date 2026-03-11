import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../core/storage/storage';
import {
  IncomeEntry,
  FixedCommitment,
  FlexibleSpendingEntry,
  EmiLoan,
  LoanGiven,
  InvestmentAsset,
  BackupPayload,
} from '../domain/models/financial';

type FinanceState = {
  cashBalance: number;
  incomes: IncomeEntry[];
  commitments: FixedCommitment[];
  flexibleSpendings: FlexibleSpendingEntry[];
  emis: EmiLoan[];
  loansGiven: LoanGiven[];
  investments: InvestmentAsset[];

  addIncome: (entry: IncomeEntry) => void;
  updateIncome: (entry: IncomeEntry) => void;
  deleteIncome: (id: string) => void;

  addCommitment: (entry: FixedCommitment) => void;
  updateCommitment: (entry: FixedCommitment) => void;
  deleteCommitment: (id: string) => void;

  addFlexibleSpending: (entry: FlexibleSpendingEntry) => void;
  updateFlexibleSpending: (entry: FlexibleSpendingEntry) => void;
  deleteFlexibleSpending: (id: string) => void;

  addEmiLoan: (entry: EmiLoan) => void;
  updateEmiLoan: (entry: EmiLoan) => void;
  deleteEmiLoan: (id: string) => void;

  addLoanGiven: (entry: LoanGiven) => void;
  updateLoanGiven: (entry: LoanGiven) => void;
  deleteLoanGiven: (id: string) => void;

  addInvestment: (entry: InvestmentAsset) => void;
  updateInvestment: (entry: InvestmentAsset) => void;
  deleteInvestment: (id: string) => void;

  restoreFromBackup: (payload: BackupPayload['data']) => void;
};

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set) => ({
      cashBalance: 0,
      incomes: [],
      commitments: [],
      flexibleSpendings: [],
      emis: [],
      loansGiven: [],
      investments: [],

      addIncome: (entry) => set((s) => ({ incomes: [...s.incomes, entry] })),
      updateIncome: (entry) => set((s) => ({ incomes: s.incomes.map((e) => e.id === entry.id ? entry : e) })),
      deleteIncome: (id) => set((s) => ({ incomes: s.incomes.filter((e) => e.id !== id) })),

      addCommitment: (entry) => set((s) => ({ commitments: [...s.commitments, entry] })),
      updateCommitment: (entry) => set((s) => ({ commitments: s.commitments.map((e) => e.id === entry.id ? entry : e) })),
      deleteCommitment: (id) => set((s) => ({ commitments: s.commitments.filter((e) => e.id !== id) })),

      addFlexibleSpending: (entry) => set((s) => ({ flexibleSpendings: [...s.flexibleSpendings, entry] })),
      updateFlexibleSpending: (entry) => set((s) => ({ flexibleSpendings: s.flexibleSpendings.map((e) => e.id === entry.id ? entry : e) })),
      deleteFlexibleSpending: (id) => set((s) => ({ flexibleSpendings: s.flexibleSpendings.filter((e) => e.id !== id) })),

      addEmiLoan: (entry) => set((s) => ({ emis: [...s.emis, entry] })),
      updateEmiLoan: (entry) => set((s) => ({ emis: s.emis.map((e) => e.id === entry.id ? entry : e) })),
      deleteEmiLoan: (id) => set((s) => ({ emis: s.emis.filter((e) => e.id !== id) })),

      addLoanGiven: (entry) => set((s) => ({ loansGiven: [...s.loansGiven, entry] })),
      updateLoanGiven: (entry) => set((s) => ({ loansGiven: s.loansGiven.map((e) => e.id === entry.id ? entry : e) })),
      deleteLoanGiven: (id) => set((s) => ({ loansGiven: s.loansGiven.filter((e) => e.id !== id) })),

      addInvestment: (entry) => set((s) => ({ investments: [...s.investments, entry] })),
      updateInvestment: (entry) => set((s) => ({ investments: s.investments.map((e) => e.id === entry.id ? entry : e) })),
      deleteInvestment: (id) => set((s) => ({ investments: s.investments.filter((e) => e.id !== id) })),

      restoreFromBackup: (payload) => set(() => ({
        incomes: payload.incomes || [],
        commitments: payload.commitments || [],
        flexibleSpendings: payload.flexibleSpendings || [],
        emis: payload.emis || [],
        loansGiven: payload.loansGiven || [],
        investments: payload.investments || [],
      })),
    }),
    {
      name: 'spendary-finance-v3',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
