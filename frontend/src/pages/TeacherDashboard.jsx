import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import AnswerCard from '../components/AnswerCard.jsx';
import Entry from '../components/Entry.jsx';
import Empty from '../components/Empty.jsx';

const TABS = [
  ['ai_generated', '⏳ Pending'],
  ['verified', '✔ Verified'],
  ['corrected', '✎ Corrected'],
  ['all', 'All'],
];

function ReviewItem({ answer, onDone }) {
  const [correcting, setCorrecting] = useState(false);
  const [text, setText] = useState(answer.correction || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const act = async (path, body) => {
    setBusy(true); setError('');
    try { await api(`/answers/${answer._id}/${path}`, { method: 'PATCH', body }); onDone(); }
    catch (e) { setError(e.message); }
    setBusy(false);
  };

  const d = answer.doubt;
  return (
    <div className="card">
      <Entry subject={d?.subject} title={d?.title} sub={`asked by ${d?.student?.name || 'unknown'}`}>
        <p className="desc">{d?.description}</p>
        <AnswerCard answer={answer} showBookmark={false} />
        {answer.verifiedBy && <p className="muted small">Reviewed by {answer.verifiedBy.name}</p>}
        {error && <p className="error">{error}</p>}
        {correcting ? (
          <div className="stack tight">
            <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write the corrected answer…" />
            <div className="row">
              <button className="btn coral" disabled={busy || !text.trim()} onClick={() => act('correct', { correction: text })}>Save correction</button>
              <button className="btn ghost" onClick={() => setCorrecting(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="row">
            <button className="btn dark" disabled={busy} onClick={() => act('verify')}>✔ Mark verified</button>
            <button className="btn ghost" onClick={() => setCorrecting(true)}>✎ Write correction</button>
          </div>
        )}
      </Entry>
    </div>
  );
}

export default function TeacherDashboard() {
  const [status, setStatus] = useState('ai_generated');
  const [answers, setAnswers] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await api(`/answers?status=${status}&limit=20`);
      setAnswers(res.data.answers); setTotal(res.data.total);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [status]);

  return (
    <>
      <div className="page-head">
        <h1 className="display lg">Review <em>queue</em></h1>
        <p className="lead">Check the AI's work. Verify it, or write the right answer. <b>{total}</b> in this view.</p>
      </div>
      <div className="chips">
        {TABS.map(([key, label]) => (
          <button key={key} className={`chip ${status === key ? 'active' : ''}`} onClick={() => setStatus(key)}>{label}</button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {!loading && answers.length === 0 && <Empty>All caught up. Nothing here!</Empty>}
      <div className="stack">
        {answers.map((a) => <ReviewItem key={a._id} answer={a} onDone={load} />)}
      </div>
    </>
  );
}
