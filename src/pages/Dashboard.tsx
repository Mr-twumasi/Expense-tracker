import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import { useTransactions } from '../context/TransactionsContext';
import { useAccounts } from '../context/AccountsContext';
import { StatCard } from '../components/StatCard';
import { SpendingDonut } from '../components/SpendingDonut';
import { MonthlyOverviewChart } from '../components/MonthlyOverviewChart';
import { AccountBadge } from '../components/AccountBadge';
import { categoryLabels } from '../data/mockTransactions';

export function Dashboard() {
  const { transactions } = useTransactions();
  const { accounts } = useAccounts();

  const { totalBalance, monthlyIncome, monthlyExpenses, savingsRate } = useMemo(() => {
    const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = income - expenses;
    const rate = income > 0 ? ((income - expenses) / income) * 100 : 0;
    return {
      totalBalance: balance,
      monthlyIncome: income,
      monthlyExpenses: expenses,
      savingsRate: rate,
    };
  }, [transactions]);

  const recent = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [transactions]
  );

  const accountBalances = useMemo(
    () =>
      accounts.map((a) => ({
        account: a,
        balance: transactions
          .filter((t) => t.accountId === a.id)
          .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0),
      })),
    [transactions, accounts]
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="font-display text-2xl font-bold mb-1">Welcome back</h1>
      <p className="text-sm text-ink/60 mb-5">Here's your financial overview this month</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <StatCard label="Total Balance" value={`GH₵${totalBalance.toLocaleString()}`} accent="ink" icon={Wallet} />
        <StatCard label="Monthly Income" value={`GH₵${monthlyIncome.toLocaleString()}`} accent="teal" icon={TrendingUp} />
        <StatCard label="Monthly Expenses" value={`GH₵${monthlyExpenses.toLocaleString()}`} accent="coral" icon={TrendingDown} />
        <StatCard label="Savings Rate" value={`${savingsRate.toFixed(1)}%`} accent="violet" icon={PiggyBank} />
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto">
        {accountBalances.map(({ account, balance }) => (
          <Link
            key={account.id}
            to="/accounts"
            className="flex-shrink-0 bg-white border border-line rounded-xl px-4 py-2.5 flex items-center gap-2 hover:border-teal transition-colors"
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: account.color }} />
            <span className="text-xs text-ink/60">{account.name}</span>
            <span className="text-sm font-display font-semibold">GH₵{balance.toLocaleString()}</span>
          </Link>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white border border-line rounded-xl p-4">
          <h2 className="font-display font-semibold text-sm mb-2">Spending by Category</h2>
          <SpendingDonut transactions={transactions} />
        </div>
        <div className="bg-white border border-line rounded-xl p-4">
          <h2 className="font-display font-semibold text-sm mb-2">Monthly Overview</h2>
          <MonthlyOverviewChart transactions={transactions} />
        </div>
      </div>

      <div className="bg-white border border-line rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-semibold text-sm">Recent Transactions</h2>
          <Link to="/transactions" className="text-xs font-medium text-teal">
            View all
          </Link>
        </div>
        <div className="flex flex-col divide-y divide-line">
          {recent.map((t) => (
            <div key={t.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="text-sm font-medium">{t.note || categoryLabels[t.category]}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-xs text-ink/50">{new Date(t.date).toLocaleDateString()}</p>
                  <AccountBadge account={accounts.find((a) => a.id === t.accountId)} />
                </div>
              </div>
              <span
                className={`font-display font-semibold text-sm ${
                  t.type === 'income' ? 'text-teal' : 'text-coral'
                }`}
              >
                {t.type === 'income' ? '+' : '-'}GH₵{t.amount.toLocaleString()}
              </span>
            </div>
          ))}
          {recent.length === 0 && (
            <p className="text-center text-ink/40 py-8 text-sm">No transactions yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
