import { useLocale } from "./locale-provider";
import { LanguageSwitch } from "./language-switch";

export function SiteNav() {
  const { preference, setPreference, t } = useLocale();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-mist/15 bg-navy/90 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between gap-6 px-[var(--page-gutter)]">
        <a href="/" className="face-display text-[1.25rem] tracking-tight text-clay" style={{ fontWeight: 700 }}>
          Outside With Shadyn
        </a>

        <nav className="flex items-center gap-7">
          <a href="/upcoming-trips" className="face-mono text-[0.72rem] text-mist transition-colors hover:text-ivory">
            {t("navTrips")}
          </a>
          <a href="/about" className="face-mono text-[0.72rem] text-mist transition-colors hover:text-ivory">
            {t("navAbout")}
          </a>
          <LanguageSwitch value={preference} onChange={setPreference} label={t("language")} />
        </nav>
      </div>
    </header>
  );
}
