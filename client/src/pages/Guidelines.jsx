import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Guidelines() {
  const { user } = useAuth();
  const toast = useToast();
  const [text, setText] = useState('');
  useEffect(() => { api.get('/guidelines').then((r) => setText(r.data.text)).catch(() => toast('Could not load guidelines')); }, [toast]);
  const save = () => api.put('/guidelines', { text }).then(() => toast('Saved')).catch(() => toast('Could not save'));
  return (
    <section className="page-placeholder">
      <h1>Community Guidelines</h1>
      {user?.role === 'admin'
        ? <><textarea rows={10} style={{ width: '100%' }} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} /><button className="primary" onClick={save}>Save</button></>
        : <p style={{ whiteSpace: 'pre-wrap' }}>{text}</p>}
    </section>
  );
}
