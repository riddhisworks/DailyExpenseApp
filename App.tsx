import React from 'react';
import V3App from './src/v3/index';
import type { Expense } from './src/types/expense';

export type RootStackParamList = {
  Home: undefined;
  AddExpense: { expense?: Expense };
  Settings: undefined;
  Summary: undefined;
};

export default function App() {
  return <V3App />;
}
