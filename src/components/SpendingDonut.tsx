import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { Transaction } from '../types';
import { categoryLabels, categoryColors } from '../data/mockTransactions';

export function SpendingDonut({ transactions }: { transactions: Transaction[] }) {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totals = expenses.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const data = Object.entries(totals).map(([category, value]) => ({
    name: categoryLabels[category as keyof typeof categoryLabels],
    value,
    color: categoryColors[category as keyof typeof categoryColors],
  }));

  if (data.length === 0) {
    return <p className="text-sm text-ink/40 text-center py-10">No expenses yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `GH₵${Number(value).toLocaleString()}`} />
      </PieChart>
    </ResponsiveContainer>
  );
}
