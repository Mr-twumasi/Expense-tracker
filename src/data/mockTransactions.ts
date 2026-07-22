import type { Transaction, Category } from '../types';

export const categoryLabels: Record<Category, string> = {
  food: 'Food',
  transportation: 'Transportation',
  housing: 'Housing',
  entertainment: 'Entertainment',
  shopping: 'Shopping',
  salary: 'Salary',
  other: 'Other',
};

export const categoryColors: Record<Category, string> = {
  food: '#e0574c',
  transportation: '#2a9d8f',
  housing: '#e6a23c',
  entertainment: '#7c6fd6',
  shopping: '#4f8fdb',
  salary: '#2a9d8f',
  other: '#94a0b8',
};

export const mockTransactions: Transaction[] = [
  { id: 't1', type: 'income', amount: 3200, category: 'salary', note: 'Monthly stipend', date: '2026-07-01T09:00:00Z', accountId: 'a1' },
  { id: 't2', type: 'expense', amount: 450, category: 'housing', note: 'Hostel fees', date: '2026-07-02T10:00:00Z', accountId: 'a1' },
  { id: 't3', type: 'expense', amount: 120, category: 'food', note: 'Groceries', date: '2026-07-04T14:00:00Z', accountId: 'a2' },
  { id: 't4', type: 'expense', amount: 60, category: 'transportation', note: 'Trotro fares', date: '2026-07-06T08:30:00Z', accountId: 'a2' },
  { id: 't5', type: 'expense', amount: 90, category: 'entertainment', note: 'Movie night', date: '2026-07-08T19:00:00Z', accountId: 'a1' },
  { id: 't6', type: 'expense', amount: 75, category: 'shopping', note: 'New shirt', date: '2026-07-10T12:00:00Z', accountId: 'a2' },
  { id: 't7', type: 'expense', amount: 55, category: 'food', note: 'Eating out', date: '2026-07-12T13:00:00Z', accountId: 'a2' },
  { id: 't8', type: 'income', amount: 200, category: 'other', note: 'Freelance gig', date: '2026-07-14T16:00:00Z', accountId: 'a1' },
];
