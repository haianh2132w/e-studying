import React, { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('programmize_dark');
      if (saved === '1') return true;
      if (saved === '0') return false;
    } catch {
      /* localStorage không khả dụng */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    try {
      localStorage.setItem('programmize_dark', darkMode ? '1' : '0');
    } catch {
      /* bỏ qua */
    }
  }, [darkMode]);

  return (
    <button
      type="button"
      onClick={() => setDarkMode((prev) => !prev)}
      title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={darkMode}
      style={{
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        border: '1px solid var(--border-color)',
        background: 'rgba(148, 163, 184, 0.1)',
        color: 'var(--text-main)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.15s ease'
      }}
    >
      {darkMode ? <Sun size={16} color="#facc15" aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </button>
  );
}
