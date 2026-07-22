import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import { computeDueOccurrences } from '../data/recurring';
import type { Transaction, TransactionType, Category, RecurringTemplate, RecurrenceFrequency } from '../types';

interface NewTransactionInput {
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  date: string;
  accountId: string;
}

interface NewRecurringInput {
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  accountId: string;
  frequency: RecurrenceFrequency;
  startDate: string;
  endDate?: string;
}

interface TransactionsContextValue {
  transactions: Transaction[];
  loading: boolean;
  addTransaction: (input: NewTransactionInput) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  recurringTemplates: RecurringTemplate[];
  addRecurringTemplate: (input: NewRecurringInput) => Promise<void>;
  deleteRecurringTemplate: (id: string) => Promise<void>;
  toggleRecurringActive: (id: string) => Promise<void>;
}

const TransactionsContext = createContext<TransactionsContextValue | undefined>(undefined);

// --- Row <-> app type mapping (DB uses snake_case, app uses camelCase) ---

interface TransactionRow {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  date: string;
  account_id: string;
  recurring_id: string | null;
}

function rowToTransaction(r: TransactionRow): Transaction {
  return {
    id: r.id,
    type: r.type,
    amount: r.amount,
    category: r.category,
    note: r.note,
    date: r.date,
    accountId: r.account_id,
    recurringId: r.recurring_id ?? undefined,
  };
}

interface RecurringRow {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  account_id: string;
  frequency: RecurrenceFrequency;
  start_date: string;
  end_date: string | null;
  next_due_date: string;
  active: boolean;
}

function rowToRecurring(r: RecurringRow): RecurringTemplate {
  return {
    id: r.id,
    type: r.type,
    amount: r.amount,
    category: r.category,
    note: r.note,
    accountId: r.account_id,
    frequency: r.frequency,
    startDate: r.start_date,
    endDate: r.end_date ?? undefined,
    nextDueDate: r.next_due_date,
    active: r.active,
  };
}

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurringTemplates, setRecurringTemplates] = useState<RecurringTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setRecurringTemplates([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    async function load() {
      const [txRes, recRes] = await Promise.all([
        supabase
          .from('transactions')
          .select('id, type, amount, category, note, date, account_id, recurring_id')
          .order('date', { ascending: false }),
        supabase
          .from('recurring_templates')
          .select('id, type, amount, category, note, account_id, frequency, start_date, end_date, next_due_date, active'),
      ]);

      if (cancelled) return;

      if (txRes.error) console.error('Failed to load transactions:', txRes.error.message);
      if (recRes.error) console.error('Failed to load recurring templates:', recRes.error.message);

      const loadedTransactions = ((txRes.data as TransactionRow[]) ?? []).map(rowToTransaction);
      const loadedTemplates = ((recRes.data as RecurringRow[]) ?? []).map(rowToRecurring);

      // Generate any recurring occurrences that have come due since we
      // last checked, writing new transaction rows and advancing each
      // template's next_due_date.
      const now = new Date();
      const newRows: Omit<TransactionRow, 'id'>[] = [];
      const templateUpdates: { id: string; next_due_date: string }[] = [];

      loadedTemplates.forEach((t) => {
        if (!t.active) return;
        const { occurrences, newNextDueDate } = computeDueOccurrences(
          t.nextDueDate,
          t.frequency,
          t.endDate,
          now
        );
        occurrences.forEach((date) => {
          newRows.push({
            type: t.type,
            amount: t.amount,
            category: t.category,
            note: t.note,
            date,
            account_id: t.accountId,
            recurring_id: t.id,
          });
        });
        if (occurrences.length > 0) {
          templateUpdates.push({ id: t.id, next_due_date: newNextDueDate });
        }
      });

      let finalTransactions = loadedTransactions;
      let finalTemplates = loadedTemplates;

      if (newRows.length > 0 && user) {
        const { data: inserted, error: insertError } = await supabase
          .from('transactions')
          .insert(newRows.map((r) => ({ ...r, user_id: user.id })))
          .select('id, type, amount, category, note, date, account_id, recurring_id');

        if (!insertError && inserted) {
          finalTransactions = [
            ...(inserted as TransactionRow[]).map(rowToTransaction),
            ...loadedTransactions,
          ];
        }

        for (const update of templateUpdates) {
          await supabase
            .from('recurring_templates')
            .update({ next_due_date: update.next_due_date })
            .eq('id', update.id);
        }
        finalTemplates = loadedTemplates.map((t) => {
          const u = templateUpdates.find((u) => u.id === t.id);
          return u ? { ...t, nextDueDate: u.next_due_date } : t;
        });
      }

      if (!cancelled) {
        setTransactions(finalTransactions);
        setRecurringTemplates(finalTemplates);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function addTransaction(input: NewTransactionInput) {
    if (!user) return;
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        type: input.type,
        amount: input.amount,
        category: input.category,
        note: input.note,
        date: input.date,
        account_id: input.accountId,
      })
      .select('id, type, amount, category, note, date, account_id, recurring_id')
      .single();

    if (error) {
      console.error('Failed to add transaction:', error.message);
      return;
    }
    setTransactions((prev) => [rowToTransaction(data as TransactionRow), ...prev]);
  }

  async function deleteTransaction(id: string) {
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) {
      console.error('Failed to delete transaction:', error.message);
      return;
    }
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  async function addRecurringTemplate(input: NewRecurringInput) {
    if (!user) return;
    const { data, error } = await supabase
      .from('recurring_templates')
      .insert({
        user_id: user.id,
        type: input.type,
        amount: input.amount,
        category: input.category,
        note: input.note,
        account_id: input.accountId,
        frequency: input.frequency,
        start_date: input.startDate,
        end_date: input.endDate ?? null,
        next_due_date: input.startDate,
        active: true,
      })
      .select('id, type, amount, category, note, account_id, frequency, start_date, end_date, next_due_date, active')
      .single();

    if (error) {
      console.error('Failed to add recurring template:', error.message);
      return;
    }

    const template = rowToRecurring(data as RecurringRow);

    // Generate any occurrences already due (e.g. start date is today or past)
    const { occurrences, newNextDueDate } = computeDueOccurrences(
      template.nextDueDate,
      template.frequency,
      template.endDate,
      new Date()
    );

    if (occurrences.length > 0) {
      const { data: inserted } = await supabase
        .from('transactions')
        .insert(
          occurrences.map((date) => ({
            user_id: user.id,
            type: template.type,
            amount: template.amount,
            category: template.category,
            note: template.note,
            date,
            account_id: template.accountId,
            recurring_id: template.id,
          }))
        )
        .select('id, type, amount, category, note, date, account_id, recurring_id');

      if (inserted) {
        setTransactions((prev) => [...(inserted as TransactionRow[]).map(rowToTransaction), ...prev]);
      }

      await supabase
        .from('recurring_templates')
        .update({ next_due_date: newNextDueDate })
        .eq('id', template.id);
      template.nextDueDate = newNextDueDate;
    }

    setRecurringTemplates((prev) => [...prev, template]);
  }

  async function deleteRecurringTemplate(id: string) {
    const { error } = await supabase.from('recurring_templates').delete().eq('id', id);
    if (error) {
      console.error('Failed to delete recurring template:', error.message);
      return;
    }
    setRecurringTemplates((prev) => prev.filter((t) => t.id !== id));
  }

  async function toggleRecurringActive(id: string) {
    const template = recurringTemplates.find((t) => t.id === id);
    if (!template) return;
    const { error } = await supabase
      .from('recurring_templates')
      .update({ active: !template.active })
      .eq('id', id);
    if (error) {
      console.error('Failed to update recurring template:', error.message);
      return;
    }
    setRecurringTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t))
    );
  }

  return (
    <TransactionsContext.Provider
      value={{
        transactions,
        loading,
        addTransaction,
        deleteTransaction,
        recurringTemplates,
        addRecurringTemplate,
        deleteRecurringTemplate,
        toggleRecurringActive,
      }}
    >
      {children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionsProvider');
  return ctx;
}
