export type TransactionType = 'income' | 'expense';

export type Category =
  | 'food'
  | 'transportation'
  | 'housing'
  | 'entertainment'
  | 'shopping'
  | 'salary'
  | 'other';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  date: string; // ISO date
  accountId: string;
  recurringId?: string; // present if generated from a recurring template
}

export interface RecurringTemplate {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  accountId: string;
  frequency: RecurrenceFrequency;
  startDate: string; // ISO date
  endDate?: string; // ISO date, optional
  nextDueDate: string; // ISO date - next occurrence still to generate
  active: boolean;
}

export interface Budget {
  category: Category;
  monthlyLimit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
}

export interface Account {
  id: string;
  name: string;
  color: string; // hex, used for tagging/badges
}
