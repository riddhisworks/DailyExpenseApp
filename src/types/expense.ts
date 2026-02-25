export type TransactionType = 'expense' | 'income';

export type ExpenseSource = 'manual' | 'text' | 'voice' | 'recurring';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly';

export type BudgetPeriod = 'daily' | 'weekly' | 'monthly';

export type Category = {
  id: string;
  name: string;
  type: TransactionType; // 'expense' or 'income'
  order: number; // For custom ordering
  createdAt: number;
};

export type RecurringExpense = {
  id: string;
  amount: number;
  category: string;
  note?: string;
  startDate: number;
  endDate?: number;
  frequency: RecurrenceFrequency;
  type?: TransactionType;
};

export type Budget = {
  id: string;
  category: string;
  amount: number;
  period: BudgetPeriod;
  createdAt: number;
  notes?: string;
};

export type Expense = {
  id: string;
  amount: number;
  category: string;
  note?: string;
  createdAt: number;
  source?: ExpenseSource;
  recurringId?: string;
  type?: TransactionType;
};
