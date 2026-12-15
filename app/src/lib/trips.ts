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

// Matches the original fixed gradient: a firm shade over the lower part of each photo.
const defaultShadow = { shadow: 80, shadowReach: 60 };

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

/** First day of a free-text range: "14 to 26 February 2027" gives "14 February 2027". */
export function tripStartDate(value: string): string {
  const text = value.trim();
  const parts = text.split(/\s+(?:to|إلى|الى|-|–|—|→)\s+/);
  if (parts.length < 2) return text;
  const [first, last] = [parts[0].trim(), parts[1].trim()];
  if (/^\d{1,2}$/.test(first)) {
    const rest = last.replace(/^\d{1,2}\s*/, "");
    return rest ? `${first} ${rest}` : first;
  }
  return first;
}

export function localizeTrip(trip: Trip, locale: Locale): Trip {
  if (locale !== "ar") return trip;
  return {
    ...trip,
    name: pickCopy(trip.nameAr, trip.name),
    route: pickCopy(trip.routeAr, trip.route),
    dates: pickCopy(trip.datesAr, trip.dates),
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
