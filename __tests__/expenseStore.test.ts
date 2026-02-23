/**
 * Test Suite for Expense Store
 * 
 * Tests all CRUD operations, AsyncStorage persistence,
 * and reminder settings management
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useExpenseStore } from '../src/store/expenseStore';
import { Expense } from '../src/types/expense';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

describe('Expense Store', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    // Reset store state
    useExpenseStore.setState({
      expenses: [],
      recurringExpenses: [],
      recurringExclusions: [],
      lastCategory: null,
      reminderEnabled: false,
      reminderTime: { hour: 20, minute: 0 },
    });
  });

  describe('Add Expense', () => {
    it('should add a new expense and save to AsyncStorage', async () => {
      const mockExpense: Expense = {
        id: '1',
        amount: 50,
        category: 'Food',
        note: 'Lunch',
        createdAt: new Date('2026-02-06').getTime(),
      };

      await useExpenseStore.getState().addExpense(mockExpense);

      const state = useExpenseStore.getState();
      expect(state.expenses).toHaveLength(1);
      expect(state.expenses[0]).toEqual(mockExpense);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'expenses',
        JSON.stringify([mockExpense])
      );
    });

    it('should update lastCategory when adding expense', async () => {
      const mockExpense: Expense = {
        id: '1',
        amount: 50,
        category: 'Food',
        note: 'Lunch',
        createdAt: new Date('2026-02-06').getTime(),
      };

      await useExpenseStore.getState().addExpense(mockExpense);

      expect(useExpenseStore.getState().lastCategory).toBe('Food');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('lastCategory', 'Food');
    });
  });

  describe('Update Expense', () => {
    it('should update an existing expense', async () => {
      const mockExpense: Expense = {
        id: '1',
        amount: 50,
        category: 'Food',
        note: 'Lunch',
        createdAt: new Date('2026-02-06').getTime(),
      };

      // Add initial expense
      await useExpenseStore.getState().addExpense(mockExpense);

      // Update expense
      await useExpenseStore.getState().updateExpense('1', {
        amount: 75,
        note: 'Dinner',
      });

      const state = useExpenseStore.getState();
      expect(state.expenses[0].amount).toBe(75);
      expect(state.expenses[0].note).toBe('Dinner');
      expect(state.expenses[0].category).toBe('Food'); // Unchanged
    });

    it('should update lastCategory when category is changed', async () => {
      const mockExpense: Expense = {
        id: '1',
        amount: 50,
        category: 'Food',
        note: 'Lunch',
        createdAt: new Date('2026-02-06').getTime(),
      };

      await useExpenseStore.getState().addExpense(mockExpense);
      await useExpenseStore.getState().updateExpense('1', { category: 'Transport' });

      expect(useExpenseStore.getState().lastCategory).toBe('Transport');
    });
  });

  describe('Delete Expense', () => {
    it('should delete an expense by id', async () => {
      const mockExpense: Expense = {
        id: '1',
        amount: 50,
        category: 'Food',
        note: 'Lunch',
        createdAt: new Date('2026-02-06').getTime(),
      };

      await useExpenseStore.getState().addExpense(mockExpense);
      await useExpenseStore.getState().deleteExpense('1');

      const state = useExpenseStore.getState();
      expect(state.expenses).toHaveLength(0);
      expect(AsyncStorage.setItem).toHaveBeenLastCalledWith('expenses', '[]');
    });

    it('should not affect other expenses when deleting', async () => {
      const expense1: Expense = {
        id: '1',
        amount: 50,
        category: 'Food',
        note: 'Lunch',
        createdAt: new Date('2026-02-06').getTime(),
      };
      const expense2: Expense = {
        id: '2',
        amount: 30,
        category: 'Transport',
        note: 'Bus',
        createdAt: new Date('2026-02-06').getTime(),
      };

      await useExpenseStore.getState().addExpense(expense1);
      await useExpenseStore.getState().addExpense(expense2);
      await useExpenseStore.getState().deleteExpense('1');

      const state = useExpenseStore.getState();
      expect(state.expenses).toHaveLength(1);
      expect(state.expenses[0].id).toBe('2');
    });
  });

  describe('Load Expenses', () => {
    it('should load expenses from AsyncStorage', async () => {
      const mockExpenses: Expense[] = [
        {
          id: '1',
          amount: 50,
          category: 'Food',
          note: 'Lunch',
          createdAt: new Date('2026-02-06').getTime(),
        },
      ];

      (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
        if (key === 'expenses') return Promise.resolve(JSON.stringify(mockExpenses));
        if (key === 'lastCategory') return Promise.resolve('Food');
        if (key === 'reminderEnabled') return Promise.resolve('true');
        if (key === 'reminderTime') return Promise.resolve('{"hour":20,"minute":0}');
        return Promise.resolve(null);
      });

      await useExpenseStore.getState().loadExpenses();

      const state = useExpenseStore.getState();
      expect(state.expenses).toHaveLength(1);
      expect(state.lastCategory).toBe('Food');
      expect(state.reminderEnabled).toBe(true);
      expect(state.reminderTime).toEqual({ hour: 20, minute: 0 });
    });

    it('should handle empty AsyncStorage gracefully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      await useExpenseStore.getState().loadExpenses();

      const state = useExpenseStore.getState();
      expect(state.expenses).toHaveLength(0);
      expect(state.lastCategory).toBeNull();
    });
  });

  describe('Reminder Settings', () => {
    it('should set reminder enabled state', async () => {
      await useExpenseStore.getState().setReminderEnabled(true);

      expect(useExpenseStore.getState().reminderEnabled).toBe(true);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'reminderEnabled',
        'true'
      );
    });

    it('should set reminder time', async () => {
      await useExpenseStore.getState().setReminderTime(9, 30);

      const state = useExpenseStore.getState();
      expect(state.reminderTime.hour).toBe(9);
      expect(state.reminderTime.minute).toBe(30);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'reminderTime',
        JSON.stringify({ hour: 9, minute: 30 })
      );
    });
  });

  describe('Clear All Expenses', () => {
    it('should clear all expenses from state', async () => {
      const mockExpense: Expense = {
        id: '1',
        amount: 50,
        category: 'Food',
        note: 'Lunch',
        createdAt: new Date('2026-02-06').getTime(),
      };

      await useExpenseStore.getState().addExpense(mockExpense);
      useExpenseStore.getState().clearAllExpenses();

      expect(useExpenseStore.getState().expenses).toHaveLength(0);
      expect(useExpenseStore.getState().recurringExpenses).toHaveLength(0);
      expect(useExpenseStore.getState().recurringExclusions).toHaveLength(0);
    });
  });

  describe('Recurring Expenses', () => {
    it('should add a recurring expense and persist it', async () => {
      const recurring = {
        id: 'rec_1',
        amount: 25,
        category: 'Bills',
        startDate: new Date('2026-02-01').getTime(),
        frequency: 'daily' as const,
      };

      await useExpenseStore.getState().addRecurringExpense(recurring);

      const state = useExpenseStore.getState();
      expect(state.recurringExpenses).toHaveLength(1);
      expect(state.recurringExpenses[0]).toEqual(recurring);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'recurringExpenses',
        JSON.stringify([recurring])
      );
    });

    it('should generate recurring expenses for a date', () => {
      useExpenseStore.setState({
        recurringExpenses: [
          {
            id: 'rec_1',
            amount: 99,
            category: 'Bills',
            startDate: new Date('2026-02-01').getTime(),
            frequency: 'daily',
          },
        ],
      });

      const occurrences = useExpenseStore
        .getState()
        .getRecurringExpensesForDate(new Date('2026-02-02'));

      expect(occurrences).toHaveLength(1);
      expect(occurrences[0].source).toBe('recurring');
      expect(occurrences[0].recurringId).toBe('rec_1');
    });

    it('should skip a recurring occurrence for a specific date', async () => {
      useExpenseStore.setState({
        recurringExpenses: [
          {
            id: 'rec_1',
            amount: 99,
            category: 'Bills',
            startDate: new Date('2026-02-01').getTime(),
            frequency: 'daily',
          },
        ],
        recurringExclusions: [],
      });

      await useExpenseStore.getState().skipRecurringOccurrence('rec_1', '2026-02-02');

      const occurrences = useExpenseStore
        .getState()
        .getRecurringExpensesForDate(new Date('2026-02-02'));

      expect(occurrences).toHaveLength(0);
    });

    it('should delete a stored recurring occurrence and exclude it', async () => {
      useExpenseStore.setState({
        expenses: [
          {
            id: 'occ_1',
            amount: 10,
            category: 'Bills',
            createdAt: new Date('2026-02-02').getTime(),
            recurringId: 'rec_1',
            source: 'recurring',
          },
        ],
        recurringExpenses: [
          {
            id: 'rec_1',
            amount: 10,
            category: 'Bills',
            startDate: new Date('2026-02-01').getTime(),
            frequency: 'daily',
          },
        ],
        recurringExclusions: [],
      });

      await useExpenseStore.getState().deleteRecurringOccurrence('rec_1', '2026-02-02');

      const state = useExpenseStore.getState();
      expect(state.expenses).toHaveLength(0);
      expect(state.recurringExclusions).toContain('rec_1:2026-02-02');
    });
  });
});
