import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function LanguageToggle() {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      title={lang === 'vi' ? 'Chuyển sang tiếng Anh (English)' : 'Switch to Vietnamese (Tiếng Việt)'}
      aria-label={lang === 'vi' ? 'Switch language to English' : 'Chuyển ngôn ngữ sang Tiếng Việt'}
      style={{
        height: '38px',
        padding: '0 10px',
        borderRadius: '999px',
        border: '1px solid var(--border-color)',
        background: 'rgba(148, 163, 184, 0.1)',
        color: 'var(--text-main)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '5px',
        cursor: 'pointer',
        fontSize: '12.5px',
        fontWeight: 700,
        letterSpacing: '0.3px',
        transition: 'all 0.15s ease',
        flexShrink: 0,
        whiteSpace: 'nowrap'
      }}
    >
      <Globe size={14} color="var(--primary)" aria-hidden="true" />
      <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
    </button>
  );
}
