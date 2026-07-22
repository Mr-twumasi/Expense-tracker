import { useState, type FormEvent } from 'react';
import { useAccounts } from '../context/AccountsContext';
import { useTransactions } from '../context/TransactionsContext';

const presetColors = ['#2a9d8f', '#e6a23c', '#7c6fd6', '#e0574c', '#4f8fdb'];

export function Accounts() {
  const { accounts, addAccount, deleteAccount } = useAccounts();
  const { transactions } = useTransactions();
  const [name, setName] = useState('');
  const [color, setColor] = useState(presetColors[0]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addAccount(name.trim(), color);
    setName('');
  }

  function balanceFor(accountId: string) {
    return transactions
      .filter((t) => t.accountId === accountId)
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-display text-2xl font-bold mb-1">Accounts</h1>
      <p className="text-sm text-ink/60 mb-5">Track balances separately across wallets</p>

      <form onSubmit={handleSubmit} className="bg-white border border-line rounded-xl p-4 mb-5 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Account name (e.g. Bank, Momo)"
          className="flex-1 px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
        />
        <select
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="px-2 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
        >
          {presetColors.map((c) => (
            <option key={c} value={c} style={{ color: c }}>
              ●
            </option>
          ))}
        </select>
        <button type="submit" className="bg-teal text-white px-3 py-2 rounded-lg text-sm font-semibold">
          Add
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {accounts.map((a) => {
          const balance = balanceFor(a.id);
          return (
            <div key={a.id} className="bg-white border border-line rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: a.color }} />
                <p className="font-medium text-sm">{a.name}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-display font-semibold text-sm ${balance < 0 ? 'text-coral' : 'text-ink'}`}>
                  GH₵{balance.toLocaleString()}
                </span>
                {accounts.length > 1 && (
                  <button
                    onClick={() => deleteAccount(a.id)}
                    className="text-ink/30 hover:text-coral text-sm"
                    aria-label="Delete account"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
