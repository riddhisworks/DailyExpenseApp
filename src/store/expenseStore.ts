import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense } from '../types/expense';

// Store interface for Zustand
interface ExpenseStore {
  expenses: Expense[];
  addExpense: (expense: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  loadExpenses: () => Promise<void>;
  clearAllExpenses: () => void;
}

// Key for AsyncStorage
const EXPENSES_KEY = 'expenses';

// Zustand store hook for managing and persisting expenses
import type { StateCreator } from 'zustand';

const expenseStoreCreator: StateCreator<ExpenseStore> = (set, get) => ({
  expenses: [],
  addExpense: async (expense: Expense) => {
    const updated = [...get().expenses, expense];
    set({ expenses: updated });
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
  },
  deleteExpense: async (id: string) => {
    const updated = get().expenses.filter((e: Expense) => e.id !== id);
    set({ expenses: updated });
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
  },
  loadExpenses: async () => {
    const data = await AsyncStorage.getItem(EXPENSES_KEY);
    if (data) set({ expenses: JSON.parse(data) });
  },
  clearAllExpenses: () => {
    set({ expenses: [] });
    AsyncStorage.removeItem(EXPENSES_KEY);
  },
});

export const useExpenseStore = create<ExpenseStore>(expenseStoreCreator);
