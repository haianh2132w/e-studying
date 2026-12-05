import React, { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('programmize_dark') === '1');

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('programmize_dark', '1');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('programmize_dark', '0');
    }
  }, [darkMode]);

  return (
    <button
      type="button"
      onClick={() => setDarkMode((prev) => !prev)}
      title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      style={{
        width: '36px',
        height: '36px',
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
      {darkMode ? <Sun size={16} color="#facc15" /> : <Moon size={16} />}
    </button>
  );
}
