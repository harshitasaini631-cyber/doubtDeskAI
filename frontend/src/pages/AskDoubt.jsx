import { useState } from 'react';
import { api } from '../api/client.js';
import { SUBJECTS, subjectMeta } from '../constants.js';
import AnswerCard from '../components/AnswerCard.jsx';
import Entry from '../components/Entry.jsx';
import { Squiggle } from '../components/Doodles.jsx';

const STEPS = [
  ['1', 'Ask', 'Pick a subject and describe what confuses you.', 'var(--yellow)'],
  ['2', 'Instant AI answer', 'Get a step-by-step explanation in seconds.', 'var(--sky)'],
  ['3', 'Teacher checks', 'Look for the ✔ Teacher verified sticker.', 'var(--pink)'],
];

export default function AskDoubt() {
  const [form, setForm] = useState({ subject: 'Maths', title: '', description: '', topic: '' });
  const [doubt, setDoubt] = useState(null);
  const [error, setError] = useState('');
  const [failedId, setFailedId] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setDoubt(null); setFailedId(null); setBusy(true);
    try {
      const res = await api('/doubts', { method: 'POST', body: { ...form, topic: form.topic || undefined } });
      setDoubt(res.data.doubt);
      setForm({ ...form, title: '', description: '', topic: '' });
    } catch (err) {
      setError(err.message);
      if (err.data?.doubtId) setFailedId(err.data.doubtId); // AI failed but the doubt was saved
    }
    setBusy(false);
  };

  const retry = async () => {
    setError(''); setBusy(true);
    try {
      const res = await api(`/doubts/${failedId}/retry`, { method: 'POST' });
      setDoubt(res.data.doubt); setFailedId(null);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <>
      <div className="page-head">
        <h1 className="display lg">What's your <em>doubt</em> today?</h1>
        <Squiggle color="var(--coral)" />
        <p className="lead">Pick a subject, tell us what's confusing, and get an answer right away.</p>
      </div>

      <div className="two">
        <form className="card form-card" onSubmit={submit}>
          {error && (
            <p className="error">
              {error} {failedId && <button type="button" className="btn dark sm" onClick={retry} disabled={busy}>Retry AI</button>}
            </p>
          )}
          <div className="field">
            <span className="field-label">Subject</span>
            <div className="chips">
              {SUBJECTS.map((s) => {
                const m = subjectMeta(s);
                const active = form.subject === s;
                return (
                  <button type="button" key={s} className={`chip ${active ? 'active' : ''}`}
                    style={active ? { background: m.color } : undefined}
                    onClick={() => setForm({ ...form, subject: s })}>
                    <span>{m.emoji}</span>{s}
                  </button>
                );
              })}
            </div>
          </div>
          <label>Title<input required maxLength={200} value={form.title} onChange={set('title')} placeholder="e.g. Derive the quadratic formula" /></label>
          <label>Describe your doubt<textarea required rows={5} maxLength={3000} value={form.description} onChange={set('description')} placeholder="What have you tried? Where do you get stuck?" /></label>
          <label>Topic <span className="muted small">(optional, helps us group doubts)</span><input maxLength={100} value={form.topic} onChange={set('topic')} placeholder="e.g. quadratic equations" /></label>
          <button className="btn coral wide" disabled={busy}>{busy ? 'Getting your answer…' : 'Get my answer →'}</button>
        </form>

        <aside className="steps">
          {STEPS.map(([n, t, d, c]) => (
            <div className="step" key={n} style={{ background: c }}>
              <span className="rank">#{n}</span>
              <div><h3 className="display sm">{t}</h3><p>{d}</p></div>
            </div>
          ))}
        </aside>
      </div>

      {doubt && (
        <div className="card result">
          <Entry subject={doubt.subject} title={doubt.title}>
            <AnswerCard answer={doubt.answer} />
          </Entry>
        </div>
      )}
    </>
  );
}
