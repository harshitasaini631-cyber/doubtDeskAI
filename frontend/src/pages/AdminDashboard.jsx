import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { SUBJECTS } from '../constants.js';
import Empty from '../components/Empty.jsx';

const COLORS = ['var(--coral)', 'var(--yellow)', 'var(--sky)', 'var(--pink)', 'var(--lav)', 'var(--mint)'];

export default function AdminDashboard() {
  const { user: me } = useAuth();
  const [filters, setFilters] = useState({ subject: '', days: '', limit: 10 });
  const [topics, setTopics] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const loadTopics = async () => {
    try {
      const q = new URLSearchParams({ limit: filters.limit, ...(filters.subject && { subject: filters.subject }), ...(filters.days && { days: filters.days }) });
      setTopics((await api(`/admin/reports/top-topics?${q}`)).data.topics);
    } catch (e) { setError(e.message); }
  };
  const loadUsers = async () => {
    try { setUsers((await api('/admin/users')).data.users); } catch (e) { setError(e.message); }
  };

  useEffect(() => { loadTopics(); /* eslint-disable-next-line */ }, [filters]);
  useEffect(() => { loadUsers(); }, []);

  const changeRole = async (id, role) => {
    setError('');
    try { await api(`/admin/users/${id}/role`, { method: 'PATCH', body: { role } }); loadUsers(); }
    catch (e) { setError(e.message); }
  };

  const max = Math.max(1, ...topics.map((t) => t.count));
  const totalDoubts = topics.reduce((s, t) => s + t.count, 0);
  const totalVerified = topics.reduce((s, t) => s + t.verifiedCount, 0);

  return (
    <>
      <div className="page-head">
        <h1 className="display lg">Admin <em>corner</em></h1>
        <p className="lead">See what students ask the most, and manage who's a teacher.</p>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="stats">
        <div className="stat" style={{ background: 'var(--yellow)' }}><b>{topics.length}</b><span>topics tracked</span></div>
        <div className="stat" style={{ background: 'var(--sky)' }}><b>{totalDoubts}</b><span>doubts in these topics</span></div>
        <div className="stat" style={{ background: 'var(--mint)' }}><b>{totalVerified}</b><span>teacher checked</span></div>
        <div className="stat" style={{ background: 'var(--pink)' }}><b>{users.length}</b><span>users</span></div>
      </div>

      <div className="card">
        <div className="row">
          <h2 className="display md">Most asked topics</h2>
          <div className="spacer" />
          <select value={filters.subject} onChange={(e) => setFilters({ ...filters, subject: e.target.value })}>
            <option value="">All subjects</option>
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={filters.days} onChange={(e) => setFilters({ ...filters, days: e.target.value })}>
            <option value="">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
        </div>
        {topics.length === 0 && <Empty>No doubts asked yet.</Empty>}
        <div className="stack tight">
          {topics.map((t, i) => (
            <div key={t.topic} className="topic">
              <span className="rank" style={{ background: COLORS[i % COLORS.length] }}>#{i + 1}</span>
              <div className="topic-body">
                <div className="row between">
                  <h3 className="display sm">{t.topic}</h3>
                  <b>{t.count}</b>
                </div>
                <div className="bar-track"><div className="bar" style={{ width: `${(t.count / max) * 100}%`, background: COLORS[i % COLORS.length] }} /></div>
                <span className="muted small">{t.subjects.join(', ')} · {t.verifiedCount} teacher checked</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="display md">Users</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><b>{u.name}</b></td>
                  <td>{u.email}</td>
                  <td>
                    <select value={u.role} disabled={u._id === me._id} onChange={(e) => changeRole(u._id, e.target.value)}>
                      <option>student</option><option>teacher</option><option>admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
