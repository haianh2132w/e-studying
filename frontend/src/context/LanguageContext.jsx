import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  localizeContent,
  localizeCourse,
  localizeClass,
  localizeDeck,
  localizePost,
  localizeEnrollment
} from '../i18n/contentDictionary';

const STORAGE_KEY = 'programmize_lang';

const LanguageContext = createContext({
  lang: 'vi',
  isVi: true,
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  tr: (vi, en) => vi,
  localizeText: (text) => text,
  localizeCourse: (c) => c,
  localizeClass: (c) => c,
  localizeDeck: (d) => d,
  localizePost: (p) => p,
  localizeEnrollment: (e) => e,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'vi') return saved;
    } catch {
      // ignore storage errors
    }
    return 'vi';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next) => {
    if (next === 'vi' || next === 'en') setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'vi' ? 'en' : 'vi'));
  }, []);

  const tr = useCallback((vi, en) => (lang === 'vi' ? vi : en), [lang]);

  const localizeText = useCallback((text) => localizeContent(text, lang), [lang]);
  const locCourse = useCallback((c) => localizeCourse(c, lang), [lang]);
  const locClass = useCallback((c) => localizeClass(c, lang), [lang]);
  const locDeck = useCallback((d) => localizeDeck(d, lang), [lang]);
  const locPost = useCallback((p) => localizePost(p, lang), [lang]);
  const locEnrollment = useCallback((e) => localizeEnrollment(e, lang), [lang]);

  const value = useMemo(
    () => ({
      lang,
      isVi: lang === 'vi',
      isEn: lang === 'en',
      setLang,
      toggleLang,
      tr,
      localizeText,
      localizeCourse: locCourse,
      localizeClass: locClass,
      localizeDeck: locDeck,
      localizePost: locPost,
      localizeEnrollment: locEnrollment,
    }),
    [lang, setLang, toggleLang, tr, localizeText, locCourse, locClass, locDeck, locPost, locEnrollment]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
