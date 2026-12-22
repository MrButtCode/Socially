import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import Toast from '../components/Toast';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const show = useCallback((text) => setToast({ text, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <Toast text={toast.text} />}
    </ToastContext.Provider>
  );
}

// Keep the existing shared hook import path used by the client.
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
