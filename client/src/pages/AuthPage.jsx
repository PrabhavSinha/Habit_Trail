import { ArrowRight, Leaf, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const { user, authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await authenticate(mode, form); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  const register = mode === 'register';
  return <main className="auth-page">
    <section className="auth-intro"><a href="/" className="brand"><span className="brand-mark"><Leaf size={20} /></span> HabitTrail</a>
      <div className="intro-copy"><p className="eyebrow">A softer kind of consistency</p><h1>Small steps.<br /><em>Steady days.</em></h1><p>Make room for the things you want to become, one ordinary day at a time.</p><div className="intro-note"><span className="note-dot" /><span>Your next good day starts here.</span></div></div>
      <div className="intro-bottom">A little better, a little at a time <span>✳</span></div>
    </section>
    <section className="auth-panel"><div className="mobile-brand"><span className="brand-mark"><Leaf size={19} /></span> HabitTrail</div><div className="auth-box">
      <p className="eyebrow">{register ? 'Make it yours' : 'Welcome back'}</p><h2>{register ? 'Begin your trail' : 'Pick up where you left off'}</h2><p className="auth-subtitle">{register ? 'Create an account and start with one small thing.' : 'Your habits are waiting right where you left them.'}</p>
      <div className="auth-tabs"><button className={!register ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button><button className={register ? 'active' : ''} onClick={() => { setMode('register'); setError(''); }}>Create account</button></div>
      <form onSubmit={submit} className="auth-form">
        {register && <label>Your name<div className="input-wrap"><UserRound size={17} /><input autoComplete="name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="How should we call you?" /></div></label>}
        <label>Email address<div className="input-wrap"><Mail size={17} /><input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div></label>
        <label>Password<div className="input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={register ? 'At least 8 characters' : 'Enter your password'} /></div></label>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <button className="button-primary auth-submit" disabled={busy}>{busy ? 'One moment…' : register ? 'Create my account' : 'Sign in'} <ArrowRight size={17} /></button>
      </form><p className="auth-footnote">Built for progress, not perfection.</p>
    </div><p className="auth-legal">Your personal habit space. Always yours.</p></section>
  </main>;
}
