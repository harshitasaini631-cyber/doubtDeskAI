import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import AnswerCard from '../components/AnswerCard.jsx';
import Entry from '../components/Entry.jsx';
import Empty from '../components/Empty.jsx';

export default function Bookmarks() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { setItems((await api('/bookmarks')).data.bookmarks); } catch (e) { setError(e.message); }
      setLoading(false);
    })();
  }, []);

  // hide items that were un-saved on this page
  const visible = items.filter((a) => user.bookmarks?.includes(a._id));

  return (
    <>
      <div className="page-head">
        <h1 className="display lg">Saved <em>answers</em></h1>
        <p className="lead">Your personal revision shelf.</p>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {!loading && visible.length === 0 && <Empty>Nothing saved yet. Tap ☆ Save on any answer.</Empty>}
      <div className="stack">
        {visible.map((a) => (
          <div className="card" key={a._id}>
            <Entry subject={a.doubt?.subject} title={a.doubt?.title}>
              <AnswerCard answer={a} />
            </Entry>
          </div>
        ))}
      </div>
    </>
  );
}
