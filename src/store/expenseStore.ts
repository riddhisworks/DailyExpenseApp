import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense } from '../types/expense';

// Store interface for Zustand

export interface ExpenseStore {
  expenses: Expense[];
  lastCategory: string | null;
  addExpense: (expense: Expense) => Promise<void>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  loadExpenses: () => Promise<void>;
  clearAllExpenses: () => void;
  setLastCategory: (category: string) => Promise<void>;
}


// Keys for AsyncStorage
const EXPENSES_KEY = 'expenses';
const LAST_CATEGORY_KEY = 'lastCategory';

// Zustand store hook for managing and persisting expenses
import type { StateCreator } from 'zustand';


const expenseStoreCreator: StateCreator<ExpenseStore> = (set, get) => ({
  expenses: [],
  lastCategory: null,
  addExpense: async (expense: Expense) => {
    const updated = [...get().expenses, expense];
    set({ expenses: updated });
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    // Persist last used category if changed
    if (expense.category && expense.category !== get().lastCategory) {
      await get().setLastCategory(expense.category);
    }
  },
  updateExpense: async (id: string, updates: Partial<Expense>) => {
    const updated = get().expenses.map((e: Expense) =>
      e.id === id ? { ...e, ...updates } : e
    );
    set({ expenses: updated });
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    // Persist last used category if changed
    if (updates.category && updates.category !== get().lastCategory) {
      await get().setLastCategory(updates.category);
    }
  },
  deleteExpense: async (id: string) => {
    const updated = get().expenses.filter((e: Expense) => e.id !== id);
    set({ expenses: updated });
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
  },
  loadExpenses: async () => {
    const data = await AsyncStorage.getItem(EXPENSES_KEY);
    if (data) set({ expenses: JSON.parse(data) });
    // Load last used category
    const lastCat = await AsyncStorage.getItem(LAST_CATEGORY_KEY);
    if (lastCat) set({ lastCategory: lastCat });
  },
  clearAllExpenses: () => {
    set({ expenses: [] });
    AsyncStorage.removeItem(EXPENSES_KEY);
  },
  setLastCategory: async (category: string) => {
    set({ lastCategory: category });
    await AsyncStorage.setItem(LAST_CATEGORY_KEY, category);
  },
});

// Create the store once and export it
export const useExpenseStore = create<ExpenseStore>(expenseStoreCreator);
