import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Register() {
  const { signUp, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [signedUp, setSignedUp] = useState(false);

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

    const ok = await signUp(email, password);
    if (ok) {
      // Supabase sends a confirmation email by default. Once the project
      // has email confirmation disabled (or the user confirms), they can
      // log in normally.
      setSignedUp(true);
    }
  }

  if (signedUp) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-panel px-4">
        <div className="w-full max-w-sm bg-white border border-line rounded-xl p-6 text-center">
          <h1 className="font-display text-xl font-bold mb-2">Check your email</h1>
          <p className="text-sm text-ink/60">
            We sent a confirmation link to <strong>{email}</strong>. Confirm it, then log in.
          </p>
          <Link to="/login" className="text-teal font-medium text-sm mt-4 inline-block">
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-panel px-4">
      <div className="w-full max-w-sm bg-white border border-line rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold mb-1">Sign up</h1>
        <p className="text-sm text-ink/60 mb-5">Create your expense tracker account</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 8 characters)"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <input
            required
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm password"
            className="w-full px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-teal"
          />

          {(localError || error) && <p className="text-xs text-coral">{localError || error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-ink/60 mt-4 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-teal font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
