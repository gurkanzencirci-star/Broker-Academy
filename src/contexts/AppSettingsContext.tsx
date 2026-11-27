import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { applyDomLanguageSync, startDomLanguageObserver } from '../utils/i18nBridge';

export type AppTheme = 'dark';
export type AppLanguage = 'tr' | 'en';

interface AppSettingsContextValue {
  theme: AppTheme;
  isDark: boolean;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  /** Instant bilingual helper: t('Türkçe metin', 'English text') */
  t: (tr: string, en: string) => string;
}

const THEME_STORAGE_KEY = 'broker_academy_theme_v1';
const LANG_STORAGE_KEY = 'broker_academy_lang_v1';

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

function loadInitialLang(): AppLanguage {
  if (typeof window === 'undefined') return 'tr';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'tr' || saved === 'en') {
      document.documentElement.lang = saved;
      return saved;
    }
  } catch {
    // ignore
  }
  document.documentElement.lang = 'tr';
  return 'tr';
}

function syncHtmlLangImmediately(next: AppLanguage) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
  }
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // ignore
  }
}

export const AppSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme: AppTheme = 'dark';
  const [lang, setLangState] = useState<AppLanguage>(loadInitialLang);
  const langRef = useRef<AppLanguage>(lang);
  langRef.current = lang;

  // Enforce Dark Obsidian Mode permanently across the entire platform
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    root.classList.remove('light-theme');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent('broker-theme-change', { detail: 'dark' }));
  }, []);

  // Synchronously align DOM bridge right after React commits so zero stale text flashes
  useLayoutEffect(() => {
    syncHtmlLangImmediately(lang);
    if (typeof document !== 'undefined' && document.body) {
      applyDomLanguageSync(document.body, lang);
      const rafId = requestAnimationFrame(() => {
        if (document.body) applyDomLanguageSync(document.body, langRef.current);
      });
      return () => cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [lang]);

  useEffect(() => {
    return startDomLanguageObserver(() => langRef.current);
  }, []);

  const setTheme = useCallback((_next: AppTheme) => {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light-theme');
  }, []);
  const toggleTheme = useCallback(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light-theme');
  }, []);

  // Set document.documentElement.lang synchronously BEFORE state update so formatMoney/formatPct
  // read the exact target locale during the very first render frame.
  const setLang = useCallback((next: AppLanguage) => {
    langRef.current = next;
    syncHtmlLangImmediately(next);
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: AppLanguage = prev === 'tr' ? 'en' : 'tr';
      langRef.current = next;
      syncHtmlLangImmediately(next);
      return next;
    });
  }, []);

  const t = useCallback((tr: string, en: string) => (lang === 'en' ? en : tr), [lang]);

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      theme,
      isDark: true,
      setTheme,
      toggleTheme,
      lang,
      setLang,
      toggleLang,
      t,
    }),
    [theme, setTheme, toggleTheme, lang, setLang, toggleLang, t]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
};

export function useAppSettings(): AppSettingsContextValue {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    return {
      theme: 'dark',
      isDark: true,
      setTheme: () => {},
      toggleTheme: () => {},
      lang: 'tr',
      setLang: () => {},
      toggleLang: () => {},
      t: (tr) => tr,
    };
  }
  return ctx;
}
