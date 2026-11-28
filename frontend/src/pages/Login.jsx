import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeFor } from '../constants.js';
import AuthShell from '../components/AuthShell.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const user = await login(form.email, form.password);
      navigate(homeFor(user.role));
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <AuthShell
      kicker="Welcome back"
      title={<>Stuck on a doubt? <em>Get unstuck.</em></>}
      lead="Ask anything and get an instant AI answer. A real teacher then verifies it, or corrects it."
    >
      <form className="card form-card" onSubmit={submit}>
        <h2 className="display sm">Log in</h2>
        {error && <p className="error">{error}</p>}
        <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button className="btn coral wide" disabled={busy}>{busy ? 'Signing in…' : 'Log in →'}</button>
        <p className="muted small center-text">New here? <Link to="/register">Create a student account</Link></p>
      </form>
    </AuthShell>
  );
}
