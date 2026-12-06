import { useRouterState } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import {
  fill,
  isAdminPath,
  pageMeta,
  translate,
  writeLangCookie,
  type Locale,
  type MessageKey,
} from "../../lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  preference: Locale;
  setPreference: (locale: Locale) => void;
  t: (key: MessageKey, values?: Record<string, string>) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ initial, children }: { initial: Locale; children: ReactNode }) {
  const [preference, setPreferenceState] = useState<Locale>(initial);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const admin = isAdminPath(pathname);
  const locale: Locale = admin ? "en" : preference;

  useEffect(() => {
    setPreferenceState(initial);
  }, [initial]);

  useEffect(() => {
    if (admin) return;
    const meta = pageMeta[normalizePath(pathname) as keyof typeof pageMeta];
    if (!meta) return;
    document.title = translate(locale, meta.title);
    const tag = document.querySelector('meta[name="description"]');
    if (tag) tag.setAttribute("content", translate(locale, meta.description));
  }, [admin, locale, pathname]);

  function setPreference(next: Locale) {
    writeLangCookie(next);
    setPreferenceState(next);
  }

  function t(key: MessageKey, values?: Record<string, string>) {
    const text = translate(locale, key);
    return values ? fill(text, values) : text;
  }

  return (
    <LocaleContext.Provider value={{ locale, preference, setPreference, t }}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}
