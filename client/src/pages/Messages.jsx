import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';

// calls fn now, then again a few seconds after each run finishes
function usePoll(fn, key) {
  useEffect(() => {
    let alive = true;
    let timer;
    const run = async () => {
      try { await fn(() => alive); } catch { /* try again next round */ }
      if (alive) timer = setTimeout(run, 4000);
    };
    run();
    return () => { alive = false; clearTimeout(timer); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

function Chat({ username }) {
  const toast = useToast();
  const [other, setOther] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const end = useRef(null);

  useEffect(() => {
    api.get(`/users/${username}`).then((r) => setOther(r.data.user)).catch(() => toast('User not found'));
  }, [username, toast]);

  usePoll(async (alive) => {
    if (!other) return;
    const { data } = await api.get(`/messages/${other.id}`);
    if (alive()) setMessages(data.messages);
  }, other?.id);

  const lastId = messages.at(-1)?._id;
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [lastId]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const { data } = await api.post(`/messages/${other.id}`, { text });
      setMessages((m) => (m.some((x) => x._id === data.message._id) ? m : [...m, data.message]));
      setText('');
    } catch (err) {
      toast(err.response?.data?.message || 'Message not sent');
    } finally {
      setSending(false);
    }
  };

  if (!other) return <div className="empty">Loading...</div>;
  return (
    <>
      <p><Link to="/messages">← All chats</Link> · <Link to={`/profile/${other.username}`}>@{other.username}</Link></p>
      <div style={{ height: '50vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {!messages.length && <p>Say hi.</p>}
        {messages.map((m) => {
          const mine = m.from !== other.id;
          return (
            <div key={m._id} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '75%', padding: '8px 12px', borderRadius: 14, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap', background: mine ? '#7c4dff' : 'rgba(128,128,128,.18)', color: mine ? '#fff' : 'inherit' }}>
              {m.text}
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <form onSubmit={send} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <input style={{ flex: 1 }} value={text} maxLength={1000} placeholder="Message..." aria-label="Message" onChange={(e) => setText(e.target.value)} />
        <button className="primary" disabled={sending || !text.trim()}>Send</button>
      </form>
    </>
  );
}

function Inbox() {
  const [list, setList] = useState(null);
  usePoll(async (alive) => {
    const { data } = await api.get('/messages');
    if (alive()) setList(data.conversations);
  }, 'inbox');
  if (!list) return <div className="empty">Loading...</div>;
  if (!list.length) return <p>No messages yet. Open someone's profile and tap Message.</p>;
  return list.map(({ user, text }) => (
    <Link className="settings-row" key={user._id} to={`/messages?to=${user.username}`}>
      <Avatar user={user} size={40} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <h2>{user.fullName || user.username}</h2>
        <p style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{text}</p>
      </div>
    </Link>
  ));
}

export default function Messages() {
  const to = useSearchParams()[0].get('to');
  return (
    <section className="page-placeholder">
      <h1>Messages</h1>
      {to ? <Chat key={to} username={to} /> : <Inbox />}
    </section>
  );
}
