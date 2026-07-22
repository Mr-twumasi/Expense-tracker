import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ForgotPassword() {
  const { requestPasswordReset, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    clearError();
    const ok = await requestPasswordReset(email);
    if (ok) setSent(true);
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-panel px-4">
        <div className="w-full max-w-sm bg-white border border-line rounded-xl p-6 text-center">
          <h1 className="font-display text-xl font-bold mb-2">Check your email</h1>
          <p className="text-sm text-ink/60">
            If an account exists for <strong>{email}</strong>, a reset link has been sent.
          </p>
          <Link to="/login" className="text-teal font-medium text-sm mt-4 inline-block">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-panel px-4">
      <div className="w-full max-w-sm bg-white border border-line rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold mb-1">Reset password</h1>
        <p className="text-sm text-ink/60 mb-5">
          Enter your email and we'll send you a reset link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />

          {error && <p className="text-xs text-coral">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>

        <p className="text-sm text-ink/60 mt-4 text-center">
          <Link to="/login" className="text-teal font-medium">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
