import { z } from "zod";

import type { Locale } from "./i18n";

// Starting copy for the homepage. The same sentences are seeded by
// migrations/0002_site_content.sql. Public pages read the database, and fall
// back to this list only when that database is unreachable.

export const sectionIds = ["hero", "unique", "guide", "memories", "upcoming", "about"] as const;

export type SectionId = (typeof sectionIds)[number];

export type SectionPhoto = { src: string; alt: string; altAr: string };

export type SiteSection = {
  id: SectionId;
  sortOrder: number;
  label: string;
  title: string;
  titleSecondary: string;
  body: string;
  kicker: string;
  caption: string;
  captionSecondary: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
  videoUrl: string;
  titleAr: string;
  titleSecondaryAr: string;
  bodyAr: string;
  kickerAr: string;
  captionAr: string;
  captionSecondaryAr: string;
  ctaLabelAr: string;
  imageAltAr: string;
  shadow: number;
  shadowReach: number;
  photos?: SectionPhoto[];
};

export const defaultSections: SiteSection[] = [
  {
    id: "hero",
    sortOrder: 0,
    label: "Hero",
    title: "Outside",
    titleSecondary: "With Shadyn",
    body: "Guided hikes in South Africa and the Swiss Alps. Eight people, long days, no bus tours.",
    kicker: "",
    caption: "",
    captionSecondary: "",
    ctaLabel: "See upcoming trips",
    ctaHref: "/upcoming-trips",
    imageUrl: "/assets/hero-still.jpg",
    imageAlt: "Two hikers on a cliff path above a rough sea",
    videoUrl: "/assets/hero-loop.mp4",
    shadow: 0,
    shadowReach: 50,
    titleAr: "في الخارج",
    titleSecondaryAr: "مع Shadyn",
    bodyAr: "رحلات مشي برفقة دليل في جنوب أفريقيا وجبال الألب السويسرية. ثمانية أشخاص، أيام طويلة، بلا جولات بالحافلات.",
    kickerAr: "",
    captionAr: "",
    captionSecondaryAr: "",
    ctaLabelAr: "شاهد الرحلات القادمة",
    imageAltAr: "متجولان على ممر منحدر فوق بحر هائج",
  },
  {
    id: "unique",
    sortOrder: 1,
    label: "Unique destination",
    title: "Unique Destination",
    titleSecondary: "",
    body: "Somewhere the buses cannot reach. Shadyn walks the line months before you arrive, and only runs it when the route is right.",
    kicker: "",
    caption: "",
    captionSecondary: "",
    ctaLabel: "",
    ctaHref: "",
    imageUrl: "/assets/unique-destination.jpg",
    imageAlt: "Remote slot canyon opening onto a still glacial lake",
    videoUrl: "",
    shadow: 70,
    shadowReach: 67,
    titleAr: "وجهة فريدة",
    titleSecondaryAr: "",
    bodyAr: "مكان لا تصل إليه الحافلات. يمشي Shadyn المسار قبل أشهر من وصولك، ولا يفتح الرحلة إلا حين يكون المسار جاهزاً.",
    kickerAr: "",
    captionAr: "",
    captionSecondaryAr: "",
    ctaLabelAr: "",
    imageAltAr: "خانق ضيق بعيد ينفتح على بحيرة جليدية ساكنة",
  },
  {
    id: "guide",
    sortOrder: 2,
    label: "With a guide",
    title: "With A Guide",
    titleSecondary: "",
    body: "Every trip is led by Shadyn. He knows where the water is, when the weather turns, and which pass to skip when the cloud comes down.",
    kicker: "",
    caption: "",
    captionSecondary: "",
    ctaLabel: "",
    ctaHref: "",
    imageUrl: "/assets/with-a-guide.jpg",
    imageAlt: "Shadyn pointing out the route to two hikers on a ridge",
    videoUrl: "",
    shadow: 60,
    shadowReach: 50,
    titleAr: "مع دليل",
    titleSecondaryAr: "",
    bodyAr: "كل رحلة يقودها Shadyn. يعرف أين الماء، ومتى ينقلب الطقس، وأي ممر يُترك حين تنخفض الغيوم.",
    kickerAr: "",
    captionAr: "",
    captionSecondaryAr: "",
    ctaLabelAr: "",
    imageAltAr: "Shadyn يشير إلى المسار لمتجولين على حافة جبل",
  },
  {
    id: "memories",
    sortOrder: 3,
    label: "Life time memories",
    title: "Life Time Memories",
    titleSecondary: "",
    body: "",
    kicker: "Dinner at altitude, not the summit photo",
    caption: "Camp above the valley, Dolomites",
    captionSecondary: "Nobody photographs the summit",
    ctaLabel: "",
    ctaHref: "",
    imageUrl: "/assets/lifetime-memories.jpg",
    imageAlt: "Hikers sharing dinner from a stove at dusk above a valley",
    videoUrl: "",
    shadow: 0,
    shadowReach: 100,
    titleAr: "ذكريات العمر",
    titleSecondaryAr: "",
    bodyAr: "",
    kickerAr: "عشاء في الأعالي، لا صورة القمة",
    captionAr: "مخيم فوق الوادي، الدولوميت",
    captionSecondaryAr: "لا أحد يصوّر القمة",
    ctaLabelAr: "",
    imageAltAr: "متجولون يتقاسمون العشاء من موقد عند الغسق فوق وادٍ",
  },
  {
    id: "upcoming",
    sortOrder: 4,
    label: "Upcoming trips",
    title: "Upcoming Trips",
    titleSecondary: "",
    body: "",
    kicker: "Patagonia, Iceland, Dolomites, 2027",
    caption: "",
    captionSecondary: "",
    ctaLabel: "Upcoming trips",
    ctaHref: "/upcoming-trips",
    imageUrl: "",
    imageAlt: "",
    videoUrl: "",
    shadow: 55,
    shadowReach: 100,
    titleAr: "الرحلات القادمة",
    titleSecondaryAr: "",
    bodyAr: "",
    kickerAr: "باتاغونيا، آيسلندا، الدولوميت، ٢٠٢٧",
    captionAr: "",
    captionSecondaryAr: "",
    ctaLabelAr: "الرحلات القادمة",
    imageAltAr: "",
  },
  {
    id: "about",
    sortOrder: 5,
    label: "About",
    title: "Shadyn",
    titleSecondary: "",
    body: "Ten years guiding the Drakensberg escarpment and the Bernese Oberland, first as a porter, now with the map.",
    kicker: "Max 8 per trip\nWilderness first aid\nCape Town and Interlaken",
    caption: "He plans every route himself, walks at the back on the climbs, and cooks dinner on a gas burner.",
    captionSecondary: "",
    ctaLabel: "See upcoming trips",
    ctaHref: "/upcoming-trips",
    imageUrl: "/assets/shadyn-portrait.jpg",
    imageAlt: "Shadyn beside a trail marker on a windy ridge",
    videoUrl: "",
    shadow: 0,
    shadowReach: 50,
    titleAr: "Shadyn",
    titleSecondaryAr: "",
    bodyAr: "عشر سنوات يقود المسارات على حافة دراكنزبرغ وأوبرلاند البيرني. بدأ حمّالاً، واليوم بيده الخريطة.",
    kickerAr: "٨ أشخاص كحد أقصى في الرحلة\nإسعاف أولي في البرية\nكيب تاون وإنترلاكن",
    captionAr: "يخطط كل مسار بنفسه، ويمشي في المؤخرة عند الصعود، ويطبخ العشاء على موقد غاز.",
    captionSecondaryAr: "",
    ctaLabelAr: "شاهد الرحلات القادمة",
    imageAltAr: "Shadyn بجانب علامة مسار على حافة عاصفة",
  },
];

export function sectionPhotos(section: SiteSection): SectionPhoto[] {
  const listed = (section.photos ?? []).flatMap((photo) => {
    const src = safeAssetUrl(photo.src);
    return src ? [{ src, alt: photo.alt, altAr: photo.altAr ?? "" }] : [];
  });
  if (listed.length) return listed;
  const src = safeAssetUrl(section.imageUrl);
  if (!src) return [];
  return [{ src, alt: section.imageAlt, altAr: section.imageAltAr ?? "" }];
}

export function localizeSection(section: SiteSection, locale: Locale): SiteSection {
  if (locale !== "ar") return section;
  return {
    ...section,
    title: pickCopy(section.titleAr, section.title),
    titleSecondary: pickCopy(section.titleSecondaryAr, section.titleSecondary),
    body: pickCopy(section.bodyAr, section.body),
    kicker: pickCopy(section.kickerAr, section.kicker),
    caption: pickCopy(section.captionAr, section.caption),
    captionSecondary: pickCopy(section.captionSecondaryAr, section.captionSecondary),
    ctaLabel: pickCopy(section.ctaLabelAr, section.ctaLabel),
    imageAlt: pickCopy(section.imageAltAr, section.imageAlt),
    photos: section.photos?.map((photo) => ({
      ...photo,
      alt: pickCopy(photo.altAr, photo.alt),
    })),
  };
}

function pickCopy(arabic: string, english: string): string {
  return arabic.trim() ? arabic : english;
}

export function clampShadow(level: number): number {
  if (!Number.isFinite(level)) return 0;
  return Math.max(0, Math.min(100, Math.round(level)));
}

export function sectionById(sections: SiteSection[], id: SectionId): SiteSection {
  return sections.find((section) => section.id === id) ?? defaultSections.find((section) => section.id === id)!;
}

// Empty is allowed. A site path or an http(s) URL is allowed. Anything else is rejected.
export function safeAssetUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("\\") &&
    !trimmed.includes("\n") &&
    !trimmed.includes(" ")
  ) {
    return trimmed;
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    return null;
  }
  return null;
}

export const sectionInputSchema = z.object({
  id: z.enum(sectionIds),
  title: z.string().max(180),
  titleSecondary: z.string().max(180),
  body: z.string().max(1200),
  kicker: z.string().max(240),
  caption: z.string().max(240),
  captionSecondary: z.string().max(240),
  ctaLabel: z.string().max(80),
  titleAr: z.string().max(180),
  titleSecondaryAr: z.string().max(180),
  bodyAr: z.string().max(1200),
  kickerAr: z.string().max(240),
  captionAr: z.string().max(240),
  captionSecondaryAr: z.string().max(240),
  ctaLabelAr: z.string().max(80),
  ctaHref: z.string().max(200),
  imageUrl: z.string().max(500),
  imageAlt: z.string().max(240),
  imageAltAr: z.string().max(240),
  videoUrl: z.string().max(500),
  shadow: z.number().int().min(0).max(100),
  shadowReach: z.number().int().min(0).max(100),
  photos: z
    .array(
      z.object({
        src: z.string().max(500),
        alt: z.string().max(240),
        altAr: z.string().max(240).optional().default(""),
      }),
    )
    .max(3),
});

export type SectionInput = z.infer<typeof sectionInputSchema>;

export const tripPhotoSchema = z.object({
  src: z.string().max(500),
  alt: z.string().max(240),
});

export const tripInputSchema = z.object({
  id: z.string().max(40),
  name: z.string().max(80),
  route: z.string().max(120),
  dates: z.string().max(80),
  destination: z.string().max(160),
  summary: z.string().max(800),
  includedText: z.string().max(4000),
  notIncludedText: z.string().max(4000),
  specsText: z.string().max(2000),
  stopsText: z.string().max(800).optional().default(""),
  nameAr: z.string().max(80).optional().default(""),
  routeAr: z.string().max(120).optional().default(""),
  datesAr: z.string().max(80).optional().default(""),
  destinationAr: z.string().max(160).optional().default(""),
  summaryAr: z.string().max(800).optional().default(""),
  includedTextAr: z.string().max(4000).optional().default(""),
  notIncludedTextAr: z.string().max(4000).optional().default(""),
  specsTextAr: z.string().max(2000).optional().default(""),
  stopsTextAr: z.string().max(800).optional().default(""),
  shadow: z.number().int().min(0).max(100).optional().default(80),
  shadowReach: z.number().int().min(0).max(100).optional().default(50),
  photos: z.array(tripPhotoSchema).max(15),
  creating: z.boolean(),
});

export type TripInput = z.infer<typeof tripInputSchema>;

export type StorageKind = "remote" | "local" | "none";

export const maxStops = 8;
export const maxStopLength = 40;

export function stopsFromText(value: string): { ok: true; stops: string[] } | { ok: false } {
  const stops = linesFromText(value);
  if (stops.length > maxStops) return { ok: false };
  if (stops.some((stop) => stop.length > maxStopLength)) return { ok: false };
  return { ok: true, stops };
}

export function linesFromText(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function specsFromText(
  value: string,
): { label: string; value: string }[] | null {
  const lines = linesFromText(value);
  if (lines.length > 8) return null;
  const specs: { label: string; value: string }[] = [];
  for (const line of lines) {
    const splitAt = line.indexOf("|");
    if (splitAt <= 0) return null;
    const label = line.slice(0, splitAt).trim();
    const specValue = line.slice(splitAt + 1).trim();
    if (!label || !specValue || label.length > 40 || specValue.length > 80) return null;
    specs.push({ label, value: specValue });
  }
  return specs;
}

export function specsToText(specs: { label: string; value: string }[]): string {
  return specs.map((spec) => `${spec.label} | ${spec.value}`).join("\n");
}

export const footerFields = [
  "brand",
  "tagline",
  "tripsLabel",
  "upcomingLabel",
  "aboutLabel",
  "contactLabel",
  "email",
  "places",
  "cancelIntro",
  "cancelLink",
  "credit",
] as const;

export type FooterField = (typeof footerFields)[number];

export type FooterCopy = Record<FooterField, string>;

export type SiteFooterContent = {
  en: FooterCopy;
  ar: FooterCopy;
};

export const defaultFooter: SiteFooterContent = {
  en: {
    brand: "Outside With Shadyn",
    tagline: "Guided hikes in South Africa and the Swiss Alps.",
    tripsLabel: "Trips",
    upcomingLabel: "Upcoming trips",
    aboutLabel: "About",
    contactLabel: "Contact",
    email: "hello@outsidewithshadyn.com",
    places: "Cape Town and Interlaken",
    cancelIntro: "Places are held with a deposit, and every departure runs on the same terms.",
    cancelLink: "Read the cancellation terms",
    credit: "Outside With Shadyn, guided hikes, 2026",
  },
  ar: {
    brand: "Outside With Shadyn",
    tagline: "رحلات مشي برفقة دليل في جنوب أفريقيا وجبال الألب السويسرية.",
    tripsLabel: "الرحلات",
    upcomingLabel: "الرحلات القادمة",
    aboutLabel: "عنّا",
    contactLabel: "تواصل",
    email: "hello@outsidewithshadyn.com",
    places: "كيب تاون وإنترلاكن",
    cancelIntro: "تُحجز الأماكن بعربون، وكل رحلة تسير على الشروط نفسها.",
    cancelLink: "اقرأ شروط الإلغاء",
    credit: "Outside With Shadyn، رحلات مشي برفقة دليل، ٢٠٢٦",
  },
};

const footerCopySchema = z.object({
  brand: z.string().max(120),
  tagline: z.string().max(400),
  tripsLabel: z.string().max(80),
  upcomingLabel: z.string().max(80),
  aboutLabel: z.string().max(80),
  contactLabel: z.string().max(80),
  email: z.string().max(160),
  places: z.string().max(160),
  cancelIntro: z.string().max(500),
  cancelLink: z.string().max(160),
  credit: z.string().max(240),
});

export const footerInputSchema = z.object({
  en: footerCopySchema,
  ar: footerCopySchema,
});

export type FooterInput = z.infer<typeof footerInputSchema>;

export function localizeFooter(footer: SiteFooterContent, locale: Locale): FooterCopy {
  if (locale !== "ar") return footer.en;
  const copy = { ...footer.ar };
  for (const field of footerFields) {
    if (!copy[field].trim()) copy[field] = footer.en[field];
  }
  return copy;
}

export function footerMailto(email: string): string {
  const trimmed = email.trim();
  return trimmed.includes("@") ? `mailto:${trimmed}` : "mailto:hello@outsidewithshadyn.com";
}
