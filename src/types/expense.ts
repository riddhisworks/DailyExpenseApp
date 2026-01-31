export type TransactionType = 'expense' | 'income';

export type Expense = {
  id: string;
  amount: number;
  category: string;
  note?: string;
  createdAt: number;
  source?: 'manual' | 'text' | 'voice';
  type?: TransactionType;
};
