/**
 * Expense Store - Zustand Global State Management
 * 
 * Purpose: Centralized state management for expense tracking app
 * 
 * Features:
 * - Expense CRUD operations (Create, Read, Update, Delete)
 * - AsyncStorage persistence for offline-first architecture
 * - Last used category tracking for better UX
 * - Daily reminder settings (enabled/disabled + time)
 * 
 * All state changes are automatically persisted to AsyncStorage
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, RecurringExpense, Budget, Category, TransactionType } from '../types/expense';

// Store interface defining all state and actions
export interface ExpenseStore {
  // Expense data
  expenses: Expense[];
  recurringExpenses: RecurringExpense[];
  recurringExclusions: string[];
  budgets: Budget[];
  categories: Category[];
  lastCategory: string | null; // For auto-filling category field
  
  // Daily reminder settings
  reminderEnabled: boolean; // Toggle state for daily notification
  reminderTime: { hour: number; minute: number }; // Scheduled notification time (24h format)
  
  // Expense management actions
  addExpense: (expense: Expense) => Promise<void>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  deleteRecurringOccurrence: (recurringId: string, dateKey: string) => Promise<void>;
  loadExpenses: () => Promise<void>; // Load from AsyncStorage on app start
  clearAllExpenses: () => void;
  setLastCategory: (category: string) => Promise<void>;
  addRecurringExpense: (recurring: RecurringExpense) => Promise<void>;
  updateRecurringExpense: (id: string, updates: Partial<RecurringExpense>) => Promise<void>;
  deleteRecurringExpense: (id: string) => Promise<void>;
  skipRecurringOccurrence: (recurringId: string, dateKey: string) => Promise<void>;
  getRecurringExpensesForDate: (date: Date) => Expense[];
  getRecurringExpensesForRange: (start: number, end: number) => Expense[];

  // Budget management actions
  addBudget: (budget: Budget) => Promise<void>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  getBudgetForCategory: (category: string) => Budget | undefined;
  calculateCategorySpent: (category: string, period: 'daily' | 'weekly' | 'monthly') => number;
  
  // Category management actions
  addCategory: (name: string, type: TransactionType) => Promise<void>;
  updateCategory: (id: string, name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  reorderCategories: (ids: string[]) => Promise<void>;
  getCategoriesByType: (type: TransactionType) => Category[];
  initializeDefaultCategories: () => Promise<void>;
  
  // Daily reminder actions
  setReminderEnabled: (enabled: boolean) => Promise<void>; // Persist reminder toggle state
  setReminderTime: (hour: number, minute: number) => Promise<void>; // Persist reminder time
}


// Keys for AsyncStorage
const EXPENSES_KEY = 'expenses';
const RECURRING_EXPENSES_KEY = 'recurringExpenses';
const RECURRING_EXCLUSIONS_KEY = 'recurringExclusions';
const BUDGETS_KEY = 'budgets';
const CATEGORIES_KEY = 'categories';
const LAST_CATEGORY_KEY = 'lastCategory';
const REMINDER_ENABLED_KEY = 'reminderEnabled';
const REMINDER_TIME_KEY = 'reminderTime';

// Zustand store hook for managing and persisting expenses
import type { StateCreator } from 'zustand';


const pad2 = (value: number) => String(value).padStart(2, '0');

const dateKeyFromDate = (date: Date): string => {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

const dateKeyFromTimestamp = (timestamp: number): string => {
  return dateKeyFromDate(new Date(timestamp));
};

const dayStartTimestamp = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

const isDateInRange = (date: Date, start: number, end?: number): boolean => {
  const target = dayStartTimestamp(date);
  const startDay = dayStartTimestamp(new Date(start));
  const endDay = end ? dayStartTimestamp(new Date(end)) : undefined;
  if (target < startDay) return false;
  if (endDay !== undefined && target > endDay) return false;
  return true;
};

const occursOnDate = (recurring: RecurringExpense, date: Date): boolean => {
  if (!isDateInRange(date, recurring.startDate, recurring.endDate)) return false;
  const start = new Date(recurring.startDate);
  switch (recurring.frequency) {
    case 'daily':
      return true;
    case 'weekly':
      return date.getDay() === start.getDay();
    case 'monthly':
      return date.getDate() === start.getDate();
    default:
      return false;
  }
};

// Default categories for expenses and income
const DEFAULT_EXPENSE_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];
const DEFAULT_INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];

const createDefaultCategories = (): Category[] => {
  const now = Date.now();
  const categories: Category[] = [];
  
  DEFAULT_EXPENSE_CATEGORIES.forEach((name, index) => {
    categories.push({
      id: `cat_exp_${index}`,
      name,
      type: 'expense',
      order: index,
      createdAt: now,
    });
  });
  
  DEFAULT_INCOME_CATEGORIES.forEach((name, index) => {
    categories.push({
      id: `cat_inc_${index}`,
      name,
      type: 'income',
      order: index,
      createdAt: now,
    });
  });
  
  return categories;
};

const expenseStoreCreator: StateCreator<ExpenseStore> = (set, get) => ({
  // Initial state
  expenses: [],
  recurringExpenses: [],
  recurringExclusions: [],
  budgets: [],
  categories: createDefaultCategories(),
  lastCategory: null,
  reminderEnabled: false, // Reminder disabled by default (privacy-first)
  reminderTime: { hour: 20, minute: 0 }, // Default: 8:00 PM
  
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
  deleteRecurringOccurrence: async (recurringId: string, dateKey: string) => {
    const updated = get().expenses.filter((e: Expense) => {
      if (!e.recurringId) return true;
      return !(e.recurringId === recurringId && dateKeyFromTimestamp(e.createdAt) === dateKey);
    });
    set({ expenses: updated });
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    await get().skipRecurringOccurrence(recurringId, dateKey);
  },
  loadExpenses: async () => {
    // Restore expenses from AsyncStorage
    const data = await AsyncStorage.getItem(EXPENSES_KEY);
    if (data) set({ expenses: JSON.parse(data) });

    // Restore recurring expenses
    const recurringData = await AsyncStorage.getItem(RECURRING_EXPENSES_KEY);
    if (recurringData) set({ recurringExpenses: JSON.parse(recurringData) });

    const exclusionData = await AsyncStorage.getItem(RECURRING_EXCLUSIONS_KEY);
    if (exclusionData) set({ recurringExclusions: JSON.parse(exclusionData) });
    
    // Restore budgets
    const budgetsData = await AsyncStorage.getItem(BUDGETS_KEY);
    if (budgetsData) set({ budgets: JSON.parse(budgetsData) });
    
    // Restore categories
    const categoriesData = await AsyncStorage.getItem(CATEGORIES_KEY);
    if (categoriesData) {
      set({ categories: JSON.parse(categoriesData) });
    } else {
      // Initialize with defaults if no categories stored
      const defaults = createDefaultCategories();
      set({ categories: defaults });
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(defaults));
    }
    
    // Restore last used category
    const lastCat = await AsyncStorage.getItem(LAST_CATEGORY_KEY);
    if (lastCat) set({ lastCategory: lastCat });
    
    // Restore reminder settings (for notification rescheduling on app restart)
    const reminderEnabled = await AsyncStorage.getItem(REMINDER_ENABLED_KEY);
    if (reminderEnabled !== null) set({ reminderEnabled: JSON.parse(reminderEnabled) });
    const reminderTime = await AsyncStorage.getItem(REMINDER_TIME_KEY);
    if (reminderTime) set({ reminderTime: JSON.parse(reminderTime) });
  },
  clearAllExpenses: () => {
    set({ expenses: [], recurringExpenses: [], recurringExclusions: [], budgets: [] });
    AsyncStorage.removeItem(EXPENSES_KEY);
    AsyncStorage.removeItem(RECURRING_EXPENSES_KEY);
    AsyncStorage.removeItem(RECURRING_EXCLUSIONS_KEY);
    AsyncStorage.removeItem(BUDGETS_KEY);
  },
  addRecurringExpense: async (recurring: RecurringExpense) => {
    const updated = [...get().recurringExpenses, recurring];
    set({ recurringExpenses: updated });
    await AsyncStorage.setItem(RECURRING_EXPENSES_KEY, JSON.stringify(updated));
  },
  updateRecurringExpense: async (id: string, updates: Partial<RecurringExpense>) => {
    const updated = get().recurringExpenses.map((r) =>
      r.id === id ? { ...r, ...updates } : r
    );
    set({ recurringExpenses: updated });
    await AsyncStorage.setItem(RECURRING_EXPENSES_KEY, JSON.stringify(updated));
  },
  deleteRecurringExpense: async (id: string) => {
    const updated = get().recurringExpenses.filter((r) => r.id !== id);
    set({ recurringExpenses: updated });
    await AsyncStorage.setItem(RECURRING_EXPENSES_KEY, JSON.stringify(updated));
  },
  skipRecurringOccurrence: async (recurringId: string, dateKey: string) => {
    const exclusionId = `${recurringId}:${dateKey}`;
    const existing = get().recurringExclusions;
    if (existing.includes(exclusionId)) return;
    const updated = [...existing, exclusionId];
    set({ recurringExclusions: updated });
    await AsyncStorage.setItem(RECURRING_EXCLUSIONS_KEY, JSON.stringify(updated));
  },
  getRecurringExpensesForDate: (date: Date) => {
    const dateKey = dateKeyFromDate(date);
    const exclusions = new Set(get().recurringExclusions);
    const existing = get().expenses;

    return get().recurringExpenses
      .filter((recurring) => occursOnDate(recurring, date))
      .filter((recurring) => {
        const exclusionId = `${recurring.id}:${dateKey}`;
        if (exclusions.has(exclusionId)) return false;
        return !existing.some(
          (e) => e.recurringId === recurring.id && dateKeyFromTimestamp(e.createdAt) === dateKey
        );
      })
      .map((recurring) => {
        const occurrenceTime = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          12,
          0,
          0
        ).getTime();
        return {
          id: `${recurring.id}:${dateKey}`,
          amount: recurring.amount,
          category: recurring.category,
          note: recurring.note,
          createdAt: occurrenceTime,
          source: 'recurring',
          recurringId: recurring.id,
          type: recurring.type,
        };
      });
  },
  getRecurringExpensesForRange: (start: number, end: number) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const results: Expense[] = [];
    const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());

    while (cursor.getTime() <= endDate.getTime()) {
      results.push(...get().getRecurringExpensesForDate(new Date(cursor)));
      cursor.setDate(cursor.getDate() + 1);
    }

    return results;
  },
  
  // Budget management
  addBudget: async (budget: Budget) => {
    const updated = [...get().budgets, budget];
    set({ budgets: updated });
    await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(updated));
  },
  
  updateBudget: async (id: string, updates: Partial<Budget>) => {
    const updated = get().budgets.map(b => b.id === id ? { ...b, ...updates } : b);
    set({ budgets: updated });
    await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(updated));
  },
  
  deleteBudget: async (id: string) => {
    const updated = get().budgets.filter(b => b.id !== id);
    set({ budgets: updated });
    await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(updated));
  },
  
  getBudgetForCategory: (category: string) => {
    return get().budgets.find(b => b.category === category);
  },
  
  calculateCategorySpent: (category: string, period: 'daily' | 'weekly' | 'monthly') => {
    const now = new Date();
    let periodStart: number;
    
    switch (period) {
      case 'daily':
        periodStart = dayStartTimestamp(now);
        break;
      case 'weekly':
        const dayOfWeek = now.getDay();
        const diff = now.getDate() - dayOfWeek;
        periodStart = dayStartTimestamp(new Date(now.setDate(diff)));
        break;
      case 'monthly':
        periodStart = dayStartTimestamp(new Date(now.getFullYear(), now.getMonth(), 1));
        break;
    }
    
    const periodEnd = now.getTime();
    
    return get().expenses
      .filter(e => {
        const isExpense = e.type !== 'income';
        const inCategory = e.category === category;
        const inPeriod = e.createdAt >= periodStart && e.createdAt <= periodEnd;
        return isExpense && inCategory && inPeriod;
      })
      .reduce((sum, e) => sum + e.amount, 0);
  },
  
  // Category management
  addCategory: async (name: string, type: TransactionType) => {
    const categories = get().categories;
    const maxOrder = Math.max(0, ...categories.filter(c => c.type === type).map(c => c.order));
    const newCategory: Category = {
      id: `cat_${Date.now()}`,
      name,
      type,
      order: maxOrder + 1,
      createdAt: Date.now(),
    };
    const updated = [...categories, newCategory];
    set({ categories: updated });
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
  },
  
  updateCategory: async (id: string, name: string) => {
    const updated = get().categories.map(c => c.id === id ? { ...c, name } : c);
    set({ categories: updated });
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
  },
  
  deleteCategory: async (id: string) => {
    const updated = get().categories.filter(c => c.id !== id);
    set({ categories: updated });
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
  },
  
  reorderCategories: async (ids: string[]) => {
    const updated = get().categories.map(c => ({
      ...c,
      order: ids.indexOf(c.id),
    })).sort((a, b) => a.order - b.order);
    set({ categories: updated });
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
  },
  
  getCategoriesByType: (type: TransactionType) => {
    return get().categories
      .filter(c => c.type === type)
      .sort((a, b) => a.order - b.order);
  },
  
  initializeDefaultCategories: async () => {
    const categories = get().categories;
    // Only initialize if no custom categories exist (only defaults)
    if (categories.length === DEFAULT_EXPENSE_CATEGORIES.length + DEFAULT_INCOME_CATEGORIES.length) {
      return;
    }
    // Reset to defaults
    const defaults = createDefaultCategories();
    set({ categories: defaults });
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(defaults));
  },
  
  setLastCategory: async (category: string) => {
    set({ lastCategory: category });
    await AsyncStorage.setItem(LAST_CATEGORY_KEY, category);
  },
  setReminderEnabled: async (enabled: boolean) => {
    set({ reminderEnabled: enabled });
    await AsyncStorage.setItem(REMINDER_ENABLED_KEY, JSON.stringify(enabled));
  },
  setReminderTime: async (hour: number, minute: number) => {
    set({ reminderTime: { hour, minute } });
    await AsyncStorage.setItem(REMINDER_TIME_KEY, JSON.stringify({ hour, minute }));
  },
});

// Create the store once and export it
export const useExpenseStore = create<ExpenseStore>(expenseStoreCreator);
