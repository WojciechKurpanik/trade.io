import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/layout/AuthShell';
import OAuthButtons from '../components/auth/OAuthButtons';
import { useAuth } from '../lib/auth';
import { Field } from './Login';

export default function Signup() {
  const nav = useNavigate();
  const signup = useAuth((s) => s.signup);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await signup(email, password, displayName);
      // New users go straight into the assessment.
      nav('/assessment');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Sign-up failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Join trade.io"
      subtitle="$100 of artificial capital, no card needed."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-nebula-cyan hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Display name" value={displayName} onChange={setDisplayName} required placeholder="What should we call you?" />
        <Field label="Email" type="email" value={email} onChange={setEmail} required />
        <Field label="Password" type="password" value={password} onChange={setPassword} required />
        {err && <div className="text-sm text-bear">{err}</div>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account & start assessment'}
        </button>
        <p className="text-center text-xs text-slate-500">
          Next: a 2-minute knowledge assessment so we know where to start you.
        </p>
      </form>
      <div className="mt-6">
        <OAuthButtons navTo="/assessment" />
      </div>
    </AuthShell>
  );
}
