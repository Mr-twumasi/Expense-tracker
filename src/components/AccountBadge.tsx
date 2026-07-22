import type { Account } from '../types';

export function AccountBadge({ account }: { account: Account | undefined }) {
  if (!account) return null;
  return (
    <span
      className="text-[10px] font-medium px-2 py-0.5 rounded-full"
      style={{ backgroundColor: `${account.color}22`, color: account.color }}
    >
      {account.name}
    </span>
  );
}
