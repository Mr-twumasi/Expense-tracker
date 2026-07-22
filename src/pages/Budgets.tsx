import { useEffect, useState } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { categoryLabels } from '../data/mockTransactions';
import type { Budget, Category } from '../types';

const allCategories = Object.keys(categoryLabels).filter((c) => c !== 'salary') as Category[];

export function Budgets() {
  const { user } = useAuth();
  const { transactions } = useTransactions();
  const [budgets, setBudgets] = useState<Budget[]>(
    allCategories.map((c) => ({ category: c, monthlyLimit: 0 }))
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('budgets')
      .select('category, monthly_limit')
      .then(({ data, error }) => {
        if (error) {
          console.error('Failed to load budgets:', error.message);
        } else if (data) {
          setBudgets((prev) =>
            prev.map((b) => {
              const match = data.find((d) => d.category === b.category);
              return match ? { ...b, monthlyLimit: match.monthly_limit } : b;
            })
          );
        }
        setLoading(false);
      });
  }, [user]);

  async function updateLimit(category: Category, value: number) {
    setBudgets((prev) =>
      prev.map((b) => (b.category === category ? { ...b, monthlyLimit: value } : b))
    );
    if (!user) return;
    const { error } = await supabase
      .from('budgets')
      .upsert({ user_id: user.id, category, monthly_limit: value }, { onConflict: 'user_id,category' });
    if (error) console.error('Failed to save budget:', error.message);
  }

  function spentFor(category: Category) {
    return transactions
      .filter((t) => t.type === 'expense' && t.category === category)
      .reduce((s, t) => s + t.amount, 0);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-display text-2xl font-bold mb-1">Budgets</h1>
      <p className="text-sm text-ink/60 mb-5">Set a monthly limit per category and track progress</p>

      {loading ? (
        <p className="text-sm text-ink/40">Loading...</p>
      ) : (
        <div className="flex flex-col gap-3">
          {budgets.map((b) => {
            const spent = spentFor(b.category);
            const pct = b.monthlyLimit > 0 ? Math.min((spent / b.monthlyLimit) * 100, 100) : 0;
            const over = b.monthlyLimit > 0 && spent > b.monthlyLimit;
            return (
              <div key={b.category} className="bg-white border border-line rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-sm">{categoryLabels[b.category]}</p>
                  <input
                    type="number"
                    min="0"
                    defaultValue={b.monthlyLimit || ''}
                    onBlur={(e) => updateLimit(b.category, Number(e.target.value))}
                    placeholder="Set limit"
                    className="w-28 px-2 py-1 rounded-lg border border-line text-sm text-right focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
                <div className="h-2 rounded-full bg-line overflow-hidden">
                  <div
                    className={`h-full rounded-full ${over ? 'bg-coral' : 'bg-teal'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-ink/50 mt-1">
                  GH₵{spent.toLocaleString()} spent
                  {b.monthlyLimit > 0 && ` of GH₵${b.monthlyLimit.toLocaleString()}`}
                  {over && <span className="text-coral font-medium"> · Over budget</span>}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
