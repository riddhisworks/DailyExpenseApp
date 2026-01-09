// Expense type definition for daily expense tracker
export type Expense = {
  id: string;
  amount: number;
  category: string;
  note?: string;
  createdAt: number;
  source?: 'manual' | 'text' | 'voice';
};
