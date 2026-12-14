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
    <div role="group" aria-label={label} className="flex items-center gap-1 border-[3px] border-ivory p-0.5">
      <LanguageOption locale="en" value={value} onChange={onChange} />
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
      className={`face-mono px-1.5 py-0.5 transition-colors ${
        active ? "bg-ivory text-[#14100d]" : "text-ivory hover:bg-clay hover:text-[#14100d]"
      }`}
    >
      {locale === "en" ? "EN" : "AR"}
    </button>
  );
}
