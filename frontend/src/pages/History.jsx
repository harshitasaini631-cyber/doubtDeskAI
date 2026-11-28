import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { SUBJECTS, subjectMeta } from '../constants.js';
import AnswerCard from '../components/AnswerCard.jsx';
import Entry from '../components/Entry.jsx';
import Empty from '../components/Empty.jsx';

export default function History() {
  const [subject, setSubject] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const q = new URLSearchParams({ page, limit: 5, ...(subject && { subject }) });
      setData((await api(`/doubts/my?${q}`)).data);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [subject, page]);

  const retry = async (id) => {
    try { await api(`/doubts/${id}/retry`, { method: 'POST' }); load(); } catch (e) { setError(e.message); }
  };

  const pick = (s) => { setPage(1); setSubject(s); };

  return (
    <>
      <div className="page-head">
        <h1 className="display lg">Your doubt <em>history</em></h1>
        <p className="lead">Everything you've asked, with answers and teacher checks.</p>
      </div>

      <div className="chips scroll">
        <button className={`chip ${subject === '' ? 'active' : ''}`} onClick={() => pick('')}>All</button>
        {SUBJECTS.map((s) => (
          <button key={s} className={`chip ${subject === s ? 'active' : ''}`}
            style={subject === s ? { background: subjectMeta(s).color } : undefined} onClick={() => pick(s)}>
            <span>{subjectMeta(s).emoji}</span>{s}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {data?.doubts.length === 0 && !loading && <Empty>No doubts here yet. Go ask one!</Empty>}

      <div className="stack">
        {data?.doubts.map((d) => (
          <div className="card" key={d._id}>
            <Entry subject={d.subject} title={d.title} sub={new Date(d.createdAt).toLocaleDateString()}>
              <p className="desc">{d.description}</p>
              {d.answer ? <AnswerCard answer={d.answer} /> : (
                <p className="error">The AI answer failed. <button className="btn dark sm" onClick={() => retry(d._id)}>Retry</button></p>
              )}
            </Entry>
          </div>
        ))}
      </div>

      {data && data.pages > 1 && (
        <div className="row pager">
          <button className="btn ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
          <span className="muted">Page {data.page} of {data.pages}</span>
          <button className="btn ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
    </>
  );
}
