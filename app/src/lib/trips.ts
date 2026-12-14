import type { Locale } from "./i18n";

export type Trip = {
  id: string;
  name: string;
  route: string;
  dates: string;
  destination: string;
  summary: string;
  included: string[];
  notIncluded: string[];
  specs: { label: string; value: string }[];
  stops: string[];
  gallery: { src: string; alt: string }[];
  nameAr: string;
  routeAr: string;
  datesAr: string;
  destinationAr: string;
  summaryAr: string;
  includedAr: string[];
  notIncludedAr: string[];
  specsAr: { label: string; value: string }[];
  stopsAr: string[];
  shadow: number;
  shadowReach: number;
};

const emptyArabic = {
  nameAr: "",
  routeAr: "",
  datesAr: "",
  destinationAr: "",
  summaryAr: "",
  includedAr: [] as string[],
  notIncludedAr: [] as string[],
  specsAr: [] as { label: string; value: string }[],
  stopsAr: [] as string[],
};

// Same look as the first brutalist build: a firm shade over the lower half of each photo.
const defaultShadow = { shadow: 80, shadowReach: 50 };

export const trips: Trip[] = [
  {
    id: "patagonia",
    name: "Patagonia",
    route: "Torres del Paine traverse",
    dates: "14 to 26 February 2027",
    destination: "Torres del Paine, Chile",
    summary:
      "Twelve days crossing the park on foot, with glacier lakes, granite towers and wind that never stops.",
    included: [
      "Park permits and camp bookings",
      "All meals on the trail",
      "Guide, first aid kit and satellite messenger",
      "Transfer from Punta Arenas",
    ],
    notIncluded: [
      "Flights to Chile",
      "Boots, pack and personal hiking gear",
      "Travel insurance",
      "Dinners in town before and after",
    ],
    specs: [
      { label: "Length", value: "12 days" },
      { label: "Group", value: "8 hikers" },
      { label: "Grade", value: "Long days, heavy packs" },
    ],
    stops: [],
    gallery: [
      { src: "/assets/gallery/patagonia-1.jpg", alt: "Granite towers of Torres del Paine at first light" },
      { src: "/assets/gallery/patagonia-2.jpg", alt: "Glacier lake under a grey Patagonian sky" },
      { src: "/assets/gallery/patagonia-3.jpg", alt: "Wind-bent grass on the Patagonian steppe" },
    ],
    ...emptyArabic,
    ...defaultShadow,
  },
  {
    id: "iceland",
    name: "Iceland",
    route: "Highlands crossing",
    dates: "8 to 17 June 2027",
    destination: "Landmannalaugar to Thorsmork, Iceland",
    summary:
      "Nine days across the highlands, between rhyolite ridges, hot rivers and black sand valleys.",
    included: [
      "Hut bookings and highland permits",
      "Breakfast, lunch and dinner on the trail",
      "Guide, river crossing kit and safety gear",
      "Transfer from Reykjavik",
    ],
    notIncluded: [
      "Flights to Iceland",
      "Sleeping bag and mattress",
      "Travel insurance",
      "Meals in Reykjavik",
    ],
    specs: [
      { label: "Length", value: "9 days" },
      { label: "Group", value: "8 hikers" },
      { label: "Grade", value: "River crossings, long light" },
    ],
    stops: [],
    gallery: [
      { src: "/assets/gallery/iceland-1.jpg", alt: "Rhyolite highland ridge in Iceland" },
      { src: "/assets/gallery/iceland-2.jpg", alt: "Waterfall dropping into a mossy Icelandic gorge" },
      { src: "/assets/gallery/iceland-3.jpg", alt: "Steam rising from a geothermal valley" },
    ],
    ...emptyArabic,
    ...defaultShadow,
  },
  {
    id: "dolomites",
    name: "Dolomites",
    route: "Via ferrata week",
    dates: "6 to 13 September 2027",
    destination: "Cortina d'Ampezzo, Italy",
    summary:
      "Eight days on the cables and ledges above Cortina, sleeping in huts below the limestone towers.",
    included: [
      "Hut bookings with half board",
      "Harness and via ferrata lanyard hire",
      "Guide on every exposed section",
      "Local transfers in the valley",
    ],
    notIncluded: [
      "Flights to Venice",
      "Boots and personal kit",
      "Travel insurance",
      "Cable car tickets",
    ],
    specs: [
      { label: "Length", value: "8 days" },
      { label: "Group", value: "6 hikers" },
      { label: "Grade", value: "Exposed, harnessed" },
    ],
    stops: [],
    gallery: [
      { src: "/assets/gallery/dolomites-1.jpg", alt: "Via ferrata cable line on a Dolomites ridge" },
      { src: "/assets/gallery/dolomites-2.jpg", alt: "Limestone towers above Cortina" },
      { src: "/assets/gallery/dolomites-3.jpg", alt: "Alpine hut on a Dolomites meadow" },
    ],
    ...emptyArabic,
    ...defaultShadow,
  },
];

function pickCopy(arabic: string, english: string): string {
  return arabic.trim() ? arabic : english;
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const MONTH_INDEX: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

type TripDay = { day: number; month: number; year: number };

function tripDay(day: number, month: number, year: number): TripDay | null {
  if (month < 0 || month > 11 || day < 1 || day > 31 || year < 1900 || year > 2200) return null;
  return { day, month, year };
}

function monthIndex(name: string): number | null {
  const index = MONTH_INDEX[name.toLowerCase()];
  return index === undefined ? null : index;
}

function parseTripDateRange(value: string): { start: TripDay; end: TripDay } | null {
  const numeric = value.match(
    /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})\s*[-–—to]+\s*(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/i,
  );
  if (numeric) {
    const start = tripDay(Number(numeric[1]), Number(numeric[2]) - 1, Number(numeric[3]));
    const end = tripDay(Number(numeric[4]), Number(numeric[5]) - 1, Number(numeric[6]));
    return start && end ? { start, end } : null;
  }

  const sameMonth = value.match(/^(\d{1,2})\s+to\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/i);
  if (sameMonth) {
    const month = monthIndex(sameMonth[3]);
    if (month === null) return null;
    const year = Number(sameMonth[4]);
    const start = tripDay(Number(sameMonth[1]), month, year);
    const end = tripDay(Number(sameMonth[2]), month, year);
    return start && end ? { start, end } : null;
  }

  const named = value.match(
    /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\s+to\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/i,
  );
  if (named) {
    const startMonth = monthIndex(named[2]);
    const endMonth = monthIndex(named[5]);
    if (startMonth === null || endMonth === null) return null;
    const start = tripDay(Number(named[1]), startMonth, Number(named[3]));
    const end = tripDay(Number(named[4]), endMonth, Number(named[6]));
    return start && end ? { start, end } : null;
  }

  const namedSameYear = value.match(
    /^(\d{1,2})\s+([A-Za-z]+)\s+to\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/i,
  );
  if (namedSameYear) {
    const startMonth = monthIndex(namedSameYear[2]);
    const endMonth = monthIndex(namedSameYear[4]);
    if (startMonth === null || endMonth === null) return null;
    const year = Number(namedSameYear[5]);
    const start = tripDay(Number(namedSameYear[1]), startMonth, year);
    const end = tripDay(Number(namedSameYear[3]), endMonth, year);
    return start && end ? { start, end } : null;
  }

  return null;
}

function stampDay(day: TripDay, withYear: boolean): string {
  const label = `${String(day.day).padStart(2, "0")} ${SHORT_MONTHS[day.month]}`;
  return withYear ? `${label} ${day.year}` : label;
}

/** Dates stay English on every language: "14 Feb → 26 Feb 2027". */
export function formatTripDates(value: string): string {
  const range = parseTripDateRange(value.trim());
  if (!range) return value;
  const startYear = range.start.year !== range.end.year;
  return `${stampDay(range.start, startYear)} → ${stampDay(range.end, true)}`;
}

export function localizeTrip(trip: Trip, locale: Locale): Trip {
  if (locale !== "ar") return trip;
  return {
    ...trip,
    name: pickCopy(trip.nameAr, trip.name),
    route: pickCopy(trip.routeAr, trip.route),
    destination: pickCopy(trip.destinationAr, trip.destination),
    summary: pickCopy(trip.summaryAr, trip.summary),
    included: trip.includedAr.length ? trip.includedAr : trip.included,
    notIncluded: trip.notIncludedAr.length ? trip.notIncludedAr : trip.notIncluded,
    specs: trip.specsAr.length ? trip.specsAr : trip.specs,
    stops: trip.stopsAr.length ? trip.stopsAr : trip.stops,
  };
}

export function tripOptionsFor(list: Trip[]) {
  return list.map((trip) => ({ value: trip.id, label: `${trip.name}, ${trip.route}` }));
}

export function slugifyTripId(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export const tripIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
