import { useLocale } from "./locale-provider";
import { CancellationNote } from "./cancellation-note";

export function SiteFooter() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-mist/15 px-[var(--page-gutter)] pb-10 pt-12">
      <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
        <div>
          <p className="face-display text-[1.25rem] text-ivory">Outside With Shadyn</p>
          <p className="mt-3 max-w-[32ch] text-[0.95rem] text-mist">{t("footerTagline")}</p>
        </div>

        <div className="flex gap-12">
          <div>
            <p className="face-mono text-steel">{t("footerTrips")}</p>
            <ul className="mt-4 space-y-2 text-[0.95rem] text-mist">
              <li>
                <a href="/upcoming-trips" className="hover:text-ivory">
                  {t("footerUpcoming")}
                </a>
              </li>
              <li>
                <a href="/about" className="hover:text-ivory">
                  {t("footerAbout")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="face-mono text-steel">{t("footerContact")}</p>
            <ul className="mt-4 space-y-2 text-[0.95rem] text-mist">
              <li>
                <a href="mailto:hello@outsidewithshadyn.com" className="hover:text-ivory">
                  hello@outsidewithshadyn.com
                </a>
              </li>
              <li>{t("footerPlaces")}</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <CancellationNote />
      </div>

      <p className="hairline face-mono mt-8 pt-5 text-steel">{t("footerCredit")}</p>
    </footer>
  );
}
