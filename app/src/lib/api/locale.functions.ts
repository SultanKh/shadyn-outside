import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

import { LANG_COOKIE, parseLocale } from "../i18n";

export const readLocale = createServerFn({ method: "GET" }).handler(async () => {
  return parseLocale(getCookie(LANG_COOKIE));
});
