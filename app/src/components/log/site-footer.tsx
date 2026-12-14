import { footerMailto } from "../../lib/content";
import { useFooterCopy } from "./footer-context";
import { CancellationNote } from "./cancellation-note";

export function SiteFooter() {
  const footer = useFooterCopy();

  return (
    <footer className="border-t-[3px] border-ivory px-[var(--page-gutter)] pb-10 pt-12">
      <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
        <div>
          <p className="face-display text-[1.25rem] uppercase text-ivory">{footer.brand}</p>
          <p className="mt-3 max-w-[32ch] text-[0.95rem] text-mist">{footer.tagline}</p>
        </div>

        <div className="flex gap-12">
          <div>
            <p className="face-mono text-steel">{footer.tripsLabel}</p>
            <ul className="mt-4 space-y-2 text-[0.95rem] text-mist">
              <li>
                <a href="/upcoming-trips" className="hover:text-ivory">
                  {footer.upcomingLabel}
                </a>
              </li>
              <li>
                <a href="/about" className="hover:text-ivory">
                  {footer.aboutLabel}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="face-mono text-steel">{footer.contactLabel}</p>
            <ul className="mt-4 space-y-2 text-[0.95rem] text-mist">
              <li>
                <a href={footerMailto(footer.email)} className="hover:text-ivory">
                  {footer.email}
                </a>
              </li>
              <li>{footer.places}</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <CancellationNote intro={footer.cancelIntro} linkLabel={footer.cancelLink} />
      </div>

      <p className="hairline face-mono mt-8 pt-5 text-steel">{footer.credit}</p>
    </footer>
  );
}
