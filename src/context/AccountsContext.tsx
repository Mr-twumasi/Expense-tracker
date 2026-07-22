import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import type { Account } from '../types';

interface AccountRow {
  id: string;
  name: string;
  color: string;
}

interface AccountsContextValue {
  accounts: Account[];
  loading: boolean;
  addAccount: (name: string, color: string) => Promise<Account | null>;
  deleteAccount: (id: string) => Promise<void>;
}

const AccountsContext = createContext<AccountsContextValue | undefined>(undefined);

export function AccountsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setAccounts([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    supabase
      .from('accounts')
      .select('id, name, color')
      .order('created_at', { ascending: true })
      .then(async ({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.error('Failed to load accounts:', error.message);
          setAccounts([]);
          setLoading(false);
          return;
        }

        let loaded = (data as AccountRow[]) ?? [];

        // Brand-new users have no accounts yet — seed one default so
        // Transactions/Budgets have somewhere to attach to right away.
        if (loaded.length === 0) {
          const { data: created, error: createError } = await supabase
            .from('accounts')
            .insert({ user_id: user.id, name: 'Cash', color: '#2a9d8f' })
            .select('id, name, color')
            .single();
          if (!createError && created) {
            loaded = [created as AccountRow];
          }
        }

        if (!cancelled) {
          setAccounts(loaded);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  async function addAccount(name: string, color: string) {
    if (!user) return null;
    const { data, error } = await supabase
      .from('accounts')
      .insert({ user_id: user.id, name, color })
      .select('id, name, color')
      .single();

    if (error) {
      console.error('Failed to add account:', error.message);
      return null;
    }
    const account = data as AccountRow;
    setAccounts((prev) => [...prev, account]);
    return account;
  }

  async function deleteAccount(id: string) {
    if (accounts.length <= 1) return; // keep at least one account
    const { error } = await supabase.from('accounts').delete().eq('id', id);
    if (error) {
      console.error('Failed to delete account:', error.message);
      return;
    }
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <AccountsContext.Provider value={{ accounts, loading, addAccount, deleteAccount }}>
      {children}
    </AccountsContext.Provider>
  );
}

export function useAccounts() {
  const ctx = useContext(AccountsContext);
  if (!ctx) throw new Error('useAccounts must be used within AccountsProvider');
  return ctx;
}
