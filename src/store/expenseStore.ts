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
import { Expense } from '../types/expense';

// Store interface defining all state and actions
export interface ExpenseStore {
  // Expense data
  expenses: Expense[];
  lastCategory: string | null; // For auto-filling category field
  
  // Daily reminder settings
  reminderEnabled: boolean; // Toggle state for daily notification
  reminderTime: { hour: number; minute: number }; // Scheduled notification time (24h format)
  
  // Expense management actions
  addExpense: (expense: Expense) => Promise<void>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  loadExpenses: () => Promise<void>; // Load from AsyncStorage on app start
  clearAllExpenses: () => void;
  setLastCategory: (category: string) => Promise<void>;
  
  // Daily reminder actions
  setReminderEnabled: (enabled: boolean) => Promise<void>; // Persist reminder toggle state
  setReminderTime: (hour: number, minute: number) => Promise<void>; // Persist reminder time
}


// Keys for AsyncStorage
const EXPENSES_KEY = 'expenses';
const LAST_CATEGORY_KEY = 'lastCategory';
const REMINDER_ENABLED_KEY = 'reminderEnabled';
const REMINDER_TIME_KEY = 'reminderTime';

// Zustand store hook for managing and persisting expenses
import type { StateCreator } from 'zustand';


const expenseStoreCreator: StateCreator<ExpenseStore> = (set, get) => ({
  // Initial state
  expenses: [],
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
  loadExpenses: async () => {
    // Restore expenses from AsyncStorage
    const data = await AsyncStorage.getItem(EXPENSES_KEY);
    if (data) set({ expenses: JSON.parse(data) });
    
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
    set({ expenses: [] });
    AsyncStorage.removeItem(EXPENSES_KEY);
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
