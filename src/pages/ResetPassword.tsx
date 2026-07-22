import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ResetPassword() {
  const { updatePassword, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    clearError();
    setLocalError(null);

    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    const ok = await updatePassword(password);
    if (ok) {
      setDone(true);
      setTimeout(() => navigate('/'), 1500);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-panel px-4">
        <div className="w-full max-w-sm bg-white border border-line rounded-xl p-6 text-center">
          <h1 className="font-display text-xl font-bold mb-2">Password updated</h1>
          <p className="text-sm text-ink/60">Taking you to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-panel px-4">
      <div className="w-full max-w-sm bg-white border border-line rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold mb-1">Set a new password</h1>
        <p className="text-sm text-ink/60 mb-5">
          You followed a reset link — choose a new password below.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min. 8 characters)"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <input
            required
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />

          {(localError || error) && <p className="text-xs text-coral">{localError || error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}
