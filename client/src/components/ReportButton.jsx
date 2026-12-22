import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import Modal from './Modal';

const REASONS = ['Spam', 'Harassment or bullying', 'Hate speech', 'Nudity', 'Violence', 'Other'];

export default function ReportButton({ targetType, targetId }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const send = (reason) => api.post('/reports', { targetType, targetId, reason })
    .then(() => toast('Report sent')).catch(() => toast('Could not send report')).finally(() => setOpen(false));
  return (
    <>
      <button type="button" className="action" onClick={() => setOpen(true)}>Report</button>
      {open && <Modal title="Why are you reporting this?" onClose={() => setOpen(false)}>
        {REASONS.map((r) => <button type="button" className="secondary" key={r} onClick={() => send(r)}>{r}</button>)}
      </Modal>}
    </>
  );
}
