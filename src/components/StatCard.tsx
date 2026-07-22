import type { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  accent?: 'teal' | 'coral' | 'violet' | 'ink';
  icon: LucideIcon;
}

const accentClass: Record<NonNullable<Props['accent']>, string> = {
  teal: 'text-teal bg-teal/10',
  coral: 'text-coral bg-coral/10',
  violet: 'text-violet bg-violet/10',
  ink: 'text-ink bg-ink/5',
};

export function StatCard({ label, value, accent = 'ink', icon: Icon }: Props) {
  return (
    <div className="bg-white border border-line rounded-xl px-4 py-3 flex items-start justify-between">
      <div>
        <p className="text-xs text-ink/50">{label}</p>
        <p className="font-display font-bold text-xl mt-0.5">{value}</p>
      </div>
      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${accentClass[accent]}`}>
        <Icon size={16} strokeWidth={2.25} />
      </span>
    </div>
  );
}
