import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell from '../components/AuthShell.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/ask');
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <AuthShell
      kicker="Join as a student"
      title={<>Every doubt has an <em>answer.</em></>}
      lead="Create your free account, post your first doubt, and watch it get answered and teacher-checked."
    >
      <form className="card form-card" onSubmit={submit}>
        <h2 className="display sm">Create account</h2>
        {error && <p className="error">{error}</p>}
        <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password (min 6 characters)<input type="password" minLength={6} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button className="btn coral wide" disabled={busy}>{busy ? 'Creating…' : 'Register →'}</button>
        <p className="muted small center-text">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </AuthShell>
  );
}
