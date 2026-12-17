import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [form, setForm] = useState({ username: '', fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (isRegister && !/^[a-zA-Z0-9._]{3,30}$/.test(form.username.trim())) {
      setError('Username must be 3–30 characters and can contain letters, numbers, dots and underscores.');
      return;
    }
    setBusy(true);
    try {
      if (isRegister) {
        await register({ username: form.username.trim(), fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
      } else {
        await login({ email: form.email.trim(), password: form.password });
      }
      navigate('/', { replace: true });
    } catch (requestError) {
      const data = requestError.response?.data;
      setError(data?.message || 'Could not connect to Socially. Check that the backend is running and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-art">
        <div className="auth-brand">social<span>ly.</span></div>
        <div><h1>Your people.<br />Your moments.<br />Your space.</h1><p>Connect with friends, share what matters, and keep every conversation close. Welcome to your little corner of the internet.</p></div>
        <small>© 2026 Socially · A student project</small>
      </section>
      <section className="auth-card-wrap">
        <div className="auth-card">
          <div className="brand" style={{ marginBottom: 25 }}>social<span>ly.</span></div>
          <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="sub">{isRegister ? 'Join Socially and start sharing your world.' : 'Sign in to continue to your community.'}</p>
          <form onSubmit={submit}>
            {isRegister && <>
              <label htmlFor="fullName">Full name</label>
              <input id="fullName" name="fullName" value={form.fullName} onChange={update} placeholder="Your full name" maxLength="60" required />
              <label htmlFor="username">Username</label>
              <input id="username" name="username" value={form.username} onChange={update} placeholder="e.g. eiman.rizwan" minLength="3" maxLength="30" required />
              <p className="field-hint">3–30 characters: letters, numbers, dots and underscores.</p>
            </>}
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required />
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} onChange={update} placeholder="At least 6 characters" minLength="6" autoComplete={isRegister ? 'new-password' : 'current-password'} required />
            {error && <div className="auth-error" role="alert">{error}</div>}
            <button className="primary" type="submit" disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}</button>
          </form>
          <div className="auth-toggle">
            {isRegister ? 'Already have an account?' : 'New to Socially?'}{' '}
            <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create an account'}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
