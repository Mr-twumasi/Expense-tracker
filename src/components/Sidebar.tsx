import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/recurring', label: 'Recurring' },
  { to: '/accounts', label: 'Accounts' },
  { to: '/budgets', label: 'Budgets' },
  { to: '/goals', label: 'Savings Goals' },
];

export function Sidebar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/login');
  }

  return (
    <aside className="w-full sm:w-56 sm:min-h-screen bg-navy text-white/80 px-4 py-5 sm:sticky sm:top-0 flex sm:flex-col">
      <h1 className="font-display font-bold text-lg text-white mb-6 px-2">
        Income <span className="text-teal">&</span> Expense
      </h1>
      <nav className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible flex-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              `whitespace-nowrap px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-teal text-navy font-semibold' : 'hover:bg-navy-light'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="hidden sm:block mt-4 pt-4 border-t border-white/10">
        <p className="text-xs text-white/50 px-2 truncate">{user?.email}</p>
        <button
          onClick={handleSignOut}
          className="w-full text-left px-2 py-2 text-sm text-white/70 hover:text-white"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
