import { useLocale } from "./locale-provider";
import { LanguageSwitch } from "./language-switch";

export function SiteNav() {
  const { preference, setPreference, t } = useLocale();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-[3px] border-ivory bg-navy">
      <div className="flex h-16 items-center justify-between gap-6 px-[var(--page-gutter)]">
        <a href="/" className="face-display text-[1.25rem] uppercase tracking-tight text-clay-text">
          Outside With Shadyn
        </a>

        <nav className="flex items-center gap-7">
          <a href="/upcoming-trips" className="face-mono px-2 py-1 text-ivory transition-colors hover:bg-clay hover:text-[#14100d]">
            {t("navTrips")}
          </a>
          <a href="/about" className="face-mono px-2 py-1 text-ivory transition-colors hover:bg-clay hover:text-[#14100d]">
            {t("navAbout")}
          </a>
          <LanguageSwitch value={preference} onChange={setPreference} label={t("language")} />
        </nav>
      </div>
    </header>
  );
}
