import { useMemo, useState, type FormEvent } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useAccounts } from '../context/AccountsContext';
import { categoryLabels } from '../data/mockTransactions';
import { exportToCSV, exportToPDF } from '../data/exportTransactions';
import { AccountBadge } from '../components/AccountBadge';
import type { Category, TransactionType, RecurrenceFrequency } from '../types';

export function Transactions() {
  const { transactions, addTransaction, deleteTransaction, addRecurringTemplate } = useTransactions();
  const { accounts } = useAccounts();

  // Add-transaction form state
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('food');
  const [note, setNote] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>('monthly');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');

  // Filter state
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<Category | 'all'>('all');
  const [filterAccount, setFilterAccount] = useState<string | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!amount) return;

    if (isRecurring) {
      await addRecurringTemplate({
        type,
        amount: Number(amount),
        category,
        note,
        accountId,
        frequency,
        startDate: new Date(startDate).toISOString(),
        endDate: endDate ? new Date(endDate).toISOString() : undefined,
      });
    } else {
      await addTransaction({
        type,
        amount: Number(amount),
        category,
        note,
        accountId,
        date: new Date().toISOString(),
      });
    }

    setAmount('');
    setNote('');
    setIsRecurring(false);
    setShowForm(false);
  }

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filterType !== 'all' && t.type !== filterType) return false;
      if (filterCategory !== 'all' && t.category !== filterCategory) return false;
      if (filterAccount !== 'all' && t.accountId !== filterAccount) return false;
      if (dateFrom && new Date(t.date) < new Date(dateFrom)) return false;
      if (dateTo && new Date(t.date) > new Date(`${dateTo}T23:59:59`)) return false;
      return true;
    });
  }, [transactions, filterType, filterCategory, filterAccount, dateFrom, dateTo]);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-2xl font-bold">Transactions</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="bg-navy text-white px-3 py-2 rounded-lg text-sm font-semibold"
        >
          + Add
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-line rounded-xl p-4 mb-4 space-y-3">
          <div className="flex gap-2">
            {(['expense', 'income'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize border ${
                  type === t ? 'bg-navy text-white border-navy' : 'bg-white border-line'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            required
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (GH₵)"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
            >
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="rounded"
            />
            Make this recurring
          </label>

          {isRecurring && (
            <div className="bg-panel rounded-lg p-3 space-y-2">
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as RecurrenceFrequency)}
                className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-ink/50">Starts</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
                <div>
                  <label className="text-xs text-ink/50">Ends (optional)</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-teal text-white font-semibold py-2 rounded-lg text-sm"
          >
            {isRecurring ? 'Save recurring transaction' : 'Save transaction'}
          </button>
        </form>
      )}

      <div className="bg-white border border-line rounded-xl p-3 mb-4 space-y-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as TransactionType | 'all')}
            className="px-2 py-1.5 rounded-lg border border-line text-xs focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as Category | 'all')}
            className="px-2 py-1.5 rounded-lg border border-line text-xs focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="all">All categories</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="px-2 py-1.5 rounded-lg border border-line text-xs focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="all">All accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-2 py-1.5 rounded-lg border border-line text-xs focus:outline-none focus:ring-2 focus:ring-teal"
            placeholder="From"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-2 py-1.5 rounded-lg border border-line text-xs focus:outline-none focus:ring-2 focus:ring-teal"
            placeholder="To"
          />
        </div>
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => exportToCSV(sorted, accounts)}
            className="flex-1 bg-panel border border-line py-1.5 rounded-lg text-xs font-medium hover:border-teal transition-colors"
          >
            Export CSV
          </button>
          <button
            onClick={() => exportToPDF(sorted, accounts)}
            className="flex-1 bg-panel border border-line py-1.5 rounded-lg text-xs font-medium hover:border-teal transition-colors"
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {sorted.map((t) => (
          <div
            key={t.id}
            className="bg-white border border-line rounded-lg px-4 py-3 flex items-center justify-between"
          >
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-sm font-medium">{t.note || categoryLabels[t.category]}</p>
                {t.recurringId && (
                  <span className="text-[10px] text-violet font-medium">↻ recurring</span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <p className="text-xs text-ink/50">
                  {categoryLabels[t.category]} · {new Date(t.date).toLocaleDateString()}
                </p>
                <AccountBadge account={accounts.find((a) => a.id === t.accountId)} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`font-display font-semibold text-sm ${
                  t.type === 'income' ? 'text-teal' : 'text-coral'
                }`}
              >
                {t.type === 'income' ? '+' : '-'}GH₵{t.amount.toLocaleString()}
              </span>
              <button
                onClick={() => deleteTransaction(t.id)}
                className="text-ink/30 hover:text-coral text-sm"
                aria-label="Delete transaction"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
        {sorted.length === 0 && (
          <p className="text-center text-ink/40 py-16 text-sm">No transactions match.</p>
        )}
      </div>
    </div>
  );
}
