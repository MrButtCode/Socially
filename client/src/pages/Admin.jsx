import { useCallback, useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Admin() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const load = useCallback(() => api.get('/admin/overview').then((r) => setData(r.data)).catch(() => toast('Could not load admin data')), [toast]);
  useEffect(() => { if (user?.role === 'admin') load(); }, [user, load]);
  if (user?.role !== 'admin') return <div className="empty">Admins only.</div>;
  if (!data) return <div className="empty">Loading...</div>;
  const act = (url, body) => api.post(url, body).then(load).catch((e) => toast(e.response?.data?.message || 'Action failed'));
  return (
    <section className="page-placeholder">
      <h1>Admin</h1>
      <p>{Object.entries(data.stats).map(([k, v]) => `${k}: ${v}`).join(' · ')}</p>
      <h2>Reports</h2>
      {!data.reports.length && <p>Nothing to review.</p>}
      {data.reports.map((r) => (
        <div className="settings-row" key={r._id}>
          <div>
            <h2>{r.targetType}: {r.reason}</h2>
            <p>by @{r.reporter?.username} · {r.target ? r.target.caption || r.target.text || r.target.username : 'already deleted'}</p>
            {r.target?.mediaUrl && <a href={r.target.mediaUrl} target="_blank" rel="noreferrer">View media</a>}
          </div>
          <div>
            {['dismiss', 'remove', 'suspend'].filter((a) => a !== 'remove' || r.targetType !== 'user').map((a) => (
              <button className="secondary" key={a} onClick={() => act(`/admin/reports/${r._id}`, { action: a })}>{a}</button>
            ))}
          </div>
        </div>
      ))}
      <h2>Suspended</h2>
      {data.suspended.map((u) => <p key={u._id}>@{u.username} <button className="secondary" onClick={() => act(`/admin/users/${u._id}/restore`)}>Restore</button></p>)}
      <h2>Activity log</h2>
      {data.log.map((l) => <p key={l._id}>{new Date(l.createdAt).toLocaleString()} · @{l.admin?.username} · {l.action}</p>)}
    </section>
  );
}
