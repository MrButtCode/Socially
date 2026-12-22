import { useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';

const modalStack = [];
let bodyOverflow = '';

export default function Modal({ title, onClose, children, wide = false, busy = false }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  const blocked = useRef(busy);
  const titleId = useId();
  useEffect(() => { close.current = onClose; blocked.current = busy; }, [onClose, busy]);
  useEffect(() => {
    const dialog = panel.current;
    if (!modalStack.length) bodyOverflow = document.body.style.overflow;
    modalStack.push(dialog);
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    const onKey = (event) => {
      if (modalStack.at(-1) !== dialog) return;
      if (event.key === 'Escape' && !blocked.current) {
        event.stopPropagation();
        close.current();
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(panel.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]') || [])
        .filter((node) => node.getClientRects().length > 0);
      const first = focusable[0], last = focusable.at(-1);
      if (!first) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) {
        event.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const index = modalStack.indexOf(dialog);
      if (index >= 0) modalStack.splice(index, 1);
      if (!modalStack.length) document.body.style.overflow = bodyOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div ref={panel} tabIndex={-1} className={`modal${wide ? ' modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-heading"><h2 id={titleId}>{title}</h2>
          <button type="button" className="modal-close" aria-label="Close dialog" disabled={busy} onClick={onClose}>×</button></div>
        {children}
      </div>
    </div>, document.body
  );
}
