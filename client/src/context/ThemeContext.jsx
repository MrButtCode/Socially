import { useEffect, useState } from 'react';
import { ThemeContext } from './theme';

const KEY = 'socially_theme';
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
function initialPreference() {
  try {
    const stored = localStorage.getItem(KEY);
    return ['light', 'dark', 'system'].includes(stored) ? stored : 'system';
  } catch { return 'system'; }
}

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(initialPreference);
  const [systemIsDark, setSystemIsDark] = useState(systemDark);
  const theme = preference === 'system' ? (systemIsDark ? 'dark' : 'light') : preference;
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const change = (event) => setSystemIsDark(event.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem(KEY, preference); } catch { /* theme still works for this session */ }
  }, [theme, preference]);
  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference, toggle: () => setPreference(theme === 'dark' ? 'light' : 'dark') }}>
      {children}
    </ThemeContext.Provider>
  );
}
