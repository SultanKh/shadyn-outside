import { createContext, useContext, type ReactNode } from "react";

import { defaultFooter, localizeFooter, type FooterCopy, type SiteFooterContent } from "../../lib/content";
import { useLocale } from "./locale-provider";

const FooterContext = createContext<SiteFooterContent>(defaultFooter);

export function FooterProvider({ footer, children }: { footer: SiteFooterContent; children: ReactNode }) {
  return <FooterContext.Provider value={footer}>{children}</FooterContext.Provider>;
}

export function useFooterCopy(): FooterCopy {
  const footer = useContext(FooterContext);
  const { locale } = useLocale();
  return localizeFooter(footer, locale);
}
