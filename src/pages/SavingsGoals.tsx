import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import type { SavingsGoal } from '../types';

interface GoalRow {
  id: string;
  name: string;
  target_amount: number;
  saved_amount: number;
  target_date: string | null;
}

function rowToGoal(r: GoalRow): SavingsGoal {
  return {
    id: r.id,
    name: r.name,
    targetAmount: r.target_amount,
    savedAmount: r.saved_amount,
    targetDate: r.target_date ?? '',
  };
}

export function SavingsGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');

  useEffect(() => {
    if (!user) return;
    supabase
      .from('savings_goals')
      .select('id, name, target_amount, saved_amount, target_date')
      .then(({ data, error }) => {
        if (error) console.error('Failed to load savings goals:', error.message);
        setGoals(((data as GoalRow[]) ?? []).map(rowToGoal));
        setLoading(false);
      });
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name || !targetAmount || !user) return;

    const { data, error } = await supabase
      .from('savings_goals')
      .insert({
        user_id: user.id,
        name,
        target_amount: Number(targetAmount),
        saved_amount: 0,
        target_date: targetDate || null,
      })
      .select('id, name, target_amount, saved_amount, target_date')
      .single();

    if (error) {
      console.error('Failed to create savings goal:', error.message);
      return;
    }

    setGoals((prev) => [...prev, rowToGoal(data as GoalRow)]);
    setName('');
    setTargetAmount('');
    setTargetDate('');
    setShowForm(false);
  }

  async function addSavings(id: string, amount: number) {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    const newAmount = goal.savedAmount + amount;
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, savedAmount: newAmount } : g)));
    const { error } = await supabase
      .from('savings_goals')
      .update({ saved_amount: newAmount })
      .eq('id', id);
    if (error) console.error('Failed to update savings goal:', error.message);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-2xl font-bold">Savings Goals</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="bg-navy text-white px-3 py-2 rounded-lg text-sm font-semibold"
        >
          + New goal
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-line rounded-xl p-4 mb-4 space-y-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Goal name (e.g. New laptop)"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <input
            required
            type="number"
            min="0"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            placeholder="Target amount (GH₵)"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <button type="submit" className="w-full bg-teal text-white font-semibold py-2 rounded-lg text-sm">
            Create goal
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-ink/40">Loading...</p>
      ) : (
        <div className="flex flex-col gap-3">
          {goals.map((g) => {
            const pct = Math.min((g.savedAmount / g.targetAmount) * 100, 100);
            return (
              <div key={g.id} className="bg-white border border-line rounded-xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-sm">{g.name}</p>
                  {g.targetDate && (
                    <p className="text-xs text-ink/50">by {new Date(g.targetDate).toLocaleDateString()}</p>
                  )}
                </div>
                <div className="h-2 rounded-full bg-line overflow-hidden">
                  <div className="h-full rounded-full bg-violet" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-xs text-ink/50">
                    GH₵{g.savedAmount.toLocaleString()} of GH₵{g.targetAmount.toLocaleString()} (
                    {pct.toFixed(0)}%)
                  </p>
                  <button
                    onClick={() => addSavings(g.id, 100)}
                    className="text-xs font-medium text-teal"
                  >
                    + Add GH₵100
                  </button>
                </div>
              </div>
            );
          })}
          {goals.length === 0 && (
            <p className="text-center text-ink/40 py-16 text-sm">No savings goals yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
