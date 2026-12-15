import type { Locale } from "../../lib/i18n";

export function LanguageSwitch({
  value,
  onChange,
  label,
}: {
  value: Locale;
  onChange: (locale: Locale) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <LanguageOption locale="en" value={value} onChange={onChange} />
      <span aria-hidden className="text-mist/50">
        /
      </span>
      <LanguageOption locale="ar" value={value} onChange={onChange} />
    </div>
  );
}

function LanguageOption({
  locale,
  value,
  onChange,
}: {
  locale: Locale;
  value: Locale;
  onChange: (locale: Locale) => void;
}) {
  const active = value === locale;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onChange(locale)}
      className={`face-mono text-[0.72rem] transition-colors ${
        active ? "text-ivory" : "text-mist hover:text-ivory"
      }`}
    >
      {locale === "en" ? "EN" : "AR"}
    </button>
  );
}
