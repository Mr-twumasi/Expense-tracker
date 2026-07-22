import { useTransactions } from '../context/TransactionsContext';
import { useAccounts } from '../context/AccountsContext';
import { categoryLabels } from '../data/mockTransactions';

const frequencyLabels = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

export function Recurring() {
  const { recurringTemplates, deleteRecurringTemplate, toggleRecurringActive } = useTransactions();
  const { accounts } = useAccounts();

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-display text-2xl font-bold mb-1">Recurring Transactions</h1>
      <p className="text-sm text-ink/60 mb-5">
        Set these up from the Transactions page — new occurrences generate automatically.
      </p>

      <div className="flex flex-col gap-2">
        {recurringTemplates.map((t) => (
          <div key={t.id} className="bg-white border border-line rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{t.note || categoryLabels[t.category]}</p>
                <p className="text-xs text-ink/50 mt-0.5">
                  {frequencyLabels[t.frequency]} · {accounts.find((a) => a.id === t.accountId)?.name} ·{' '}
                  {categoryLabels[t.category]}
                </p>
              </div>
              <span
                className={`font-display font-semibold text-sm ${
                  t.type === 'income' ? 'text-teal' : 'text-coral'
                }`}
              >
                {t.type === 'income' ? '+' : '-'}GH₵{t.amount.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-ink/40 mt-2">
              Next due {new Date(t.nextDueDate).toLocaleDateString()}
              {t.endDate && ` · ends ${new Date(t.endDate).toLocaleDateString()}`}
            </p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => toggleRecurringActive(t.id)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium border ${
                  t.active ? 'bg-panel border-line' : 'bg-teal/10 border-teal text-teal'
                }`}
              >
                {t.active ? 'Pause' : 'Resume'}
              </button>
              <button
                onClick={() => deleteRecurringTemplate(t.id)}
                className="flex-1 py-1.5 rounded-lg text-xs font-medium border border-line text-coral"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {recurringTemplates.length === 0 && (
          <p className="text-center text-ink/40 py-16 text-sm">
            No recurring transactions yet. Check "Make this recurring" when adding a transaction.
          </p>
        )}
      </div>
    </div>
  );
}
