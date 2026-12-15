export const locales = ["en", "ar"] as const;

export type Locale = (typeof locales)[number];

export const LANG_COOKIE = "lang";

const messages = {
  en: {
    language: "Language",
    navTrips: "Trips",
    navAbout: "About",
    footerTagline: "Guided hikes in South Africa and the Swiss Alps.",
    footerTrips: "Trips",
    footerUpcoming: "Upcoming trips",
    footerAbout: "About",
    footerContact: "Contact",
    footerPlaces: "Cape Town and Interlaken",
    footerCredit: "Outside With Shadyn, guided hikes, 2026",
    cancelIntro: "Places are held with a deposit, and every departure runs on the same terms.",
    cancelRead: "Read the cancellation terms",
    close: "Close",
    cancelKicker: "Cancellation",
    cancelTitle: "How cancellation works",
    cancelWhen60: "60 or more days out",
    cancelWhat60: "Deposit refunded in full",
    cancelWhen30: "59 to 30 days",
    cancelWhat30: "Half the deposit is kept",
    cancelWhenLate: "Under 30 days",
    cancelWhatLate: "The deposit is kept",
    cancelBody:
      "If Shadyn cancels a departure for weather or safety, the deposit is refunded in full or moved to the next departure, your choice. Written terms go out with the dates.",
    cancelGotIt: "Got it",
    aboutTitle: "About Shadyn, Outside With Shadyn",
    aboutDescription:
      "Shadyn guides hikes in the Drakensberg and the Bernese Oberland. Groups of eight, routes planned by hand.",
    aboutAlt: "Shadyn beside a trail marker on a windy ridge",
    aboutLead:
      "Ten years guiding the Drakensberg escarpment and the Bernese Oberland, first as a porter, now with the map.",
    aboutSecond:
      "He plans every route himself, walks at the back on the climbs, and cooks dinner on a gas burner.",
    aboutFactGroup: "Max 8 per trip",
    aboutFactAid: "Wilderness first aid",
    aboutFactPlaces: "Cape Town and Interlaken",
    aboutCta: "See upcoming trips",
    homeTitle: "Outside With Shadyn",
    homeDescription:
      "Guided hikes in South Africa and the Swiss Alps. Groups of eight, long days, no bus tours.",
    tripsTitle: "Upcoming Trips, Outside With Shadyn",
    tripsDescription: "Open a trip for dates and photos, then sign up with your name and number.",
    tripsHeading: "Upcoming trips",
    tripsLead: "Open a trip, look at the gallery, sign up with your number",
    tripsEmpty: "No departures are listed yet.",
    tripOpen: "Open {name} details",
    tripClose: "Close {name} details",
    details: "Details",
    destination: "Destination",
    stops: "Stops",
    dates: "Dates",
    including: "Including",
    notIncluding: "Not including",
    signUp: "Sign me up",
    groupCap: "Eight people maximum",
    nextPhoto: "Next photo",
    stopsBack: "Previous stops",
    stopsForward: "More stops",
    signupReceived: "Details received",
    signupOnList: "You are on the list, {name}",
    signupReply:
      "Shadyn has your number for {trip}. He replies within two days with dates, kit list and a straight answer on whether the route suits you.",
    signupBack: "Back to the trips",
    signupFallbackTrip: "the list",
    signupHeadingFallback: "Upcoming trip",
    fieldName: "Name",
    errorName: "Tell Shadyn what to call you.",
    fieldCity: "City",
    errorCity: "Add the city you live in.",
    fieldAge: "Age",
    errorAge: "Add your age.",
    fieldEmail: "Email, optional",
    errorEmail: "That email does not look right.",
    fieldPhone: "Phone number",
    errorPhone: "Add a number he can reach you on.",
    fieldTrip: "Desired trip",
    tripEither: "Not sure yet, any of them",
    signupSendFail: "That did not send. Try it once more.",
    signupOffline: "The list is not reachable right now. Try again in a minute.",
    signupPick: "Pick a trip from the list.",
    sending: "Sending",
    sendDetails: "Send my details",
    signupNote: "No payment, no spam, one reply",
    missingKicker: "Off the map",
    missingTitle: "No trail here",
    missingBody: "This page is not part of the journal. The trips Shadyn leads are on the front page.",
    missingBack: "Back to the trips",
    errorKicker: "Weather turned",
    errorTitle: "This page did not load",
    errorBody: "Something broke on the way here. Reload it, or head back to the front page.",
    errorRetry: "Try again",
    errorHome: "Front page",
  },
  ar: {
    language: "اللغة",
    navTrips: "الرحلات",
    navAbout: "عنّا",
    footerTagline: "رحلات مشي برفقة دليل في جنوب أفريقيا وجبال الألب السويسرية.",
    footerTrips: "الرحلات",
    footerUpcoming: "الرحلات القادمة",
    footerAbout: "عنّا",
    footerContact: "تواصل",
    footerPlaces: "كيب تاون وإنترلاكن",
    footerCredit: "Outside With Shadyn، رحلات مشي برفقة دليل، ٢٠٢٦",
    cancelIntro: "تُحجز الأماكن بعربون، وكل رحلة تسير على الشروط نفسها.",
    cancelRead: "اقرأ شروط الإلغاء",
    close: "إغلاق",
    cancelKicker: "الإلغاء",
    cancelTitle: "كيف يعمل الإلغاء",
    cancelWhen60: "قبل ٦٠ يوماً أو أكثر",
    cancelWhat60: "يُرد العربون كاملاً",
    cancelWhen30: "من ٥٩ إلى ٣٠ يوماً",
    cancelWhat30: "يُحتجز نصف العربون",
    cancelWhenLate: "أقل من ٣٠ يوماً",
    cancelWhatLate: "يُحتجز العربون",
    cancelBody:
      "إذا ألغى Shadyn الرحلة بسبب الطقس أو السلامة، يُرد العربون كاملاً أو يُنقل إلى الرحلة التالية، كما تختار. الشروط المكتوبة تُرسل مع المواعيد.",
    cancelGotIt: "حسناً",
    aboutTitle: "عن Shadyn، Outside With Shadyn",
    aboutDescription:
      "يقود Shadyn رحلات المشي في دراكنزبرغ وأوبرلاند البيرني. مجموعات من ثمانية، ومسارات يخططها بنفسه.",
    aboutAlt: "Shadyn بجانب علامة مسار على حافة عاصفة",
    aboutLead:
      "عشر سنوات يقود المسارات على حافة دراكنزبرغ وأوبرلاند البيرني. بدأ حمّالاً، واليوم بيده الخريطة.",
    aboutSecond: "يخطط كل مسار بنفسه، ويمشي في المؤخرة عند الصعود، ويطبخ العشاء على موقد غاز.",
    aboutFactGroup: "٨ أشخاص كحد أقصى في الرحلة",
    aboutFactAid: "إسعاف أولي في البرية",
    aboutFactPlaces: "كيب تاون وإنترلاكن",
    aboutCta: "شاهد الرحلات القادمة",
    homeTitle: "Outside With Shadyn",
    homeDescription:
      "رحلات مشي برفقة دليل في جنوب أفريقيا وجبال الألب السويسرية. مجموعات من ثمانية، أيام طويلة، بلا جولات بالحافلات.",
    tripsTitle: "الرحلات القادمة، Outside With Shadyn",
    tripsDescription: "افتح رحلة للاطلاع على المواعيد والصور، ثم سجّل باسمك ورقم هاتفك.",
    tripsHeading: "الرحلات القادمة",
    tripsLead: "افتح رحلة، شاهد الصور، وسجّل برقم هاتفك",
    tripsEmpty: "لا رحلات معلنة بعد.",
    tripOpen: "افتح تفاصيل {name}",
    tripClose: "أغلق تفاصيل {name}",
    details: "التفاصيل",
    destination: "الوجهة",
    stops: "المحطات",
    dates: "المواعيد",
    including: "يشمل",
    notIncluding: "لا يشمل",
    signUp: "سجّلني",
    groupCap: "ثمانية أشخاص كحد أقصى",
    nextPhoto: "الصورة التالية",
    stopsBack: "المحطات السابقة",
    stopsForward: "المزيد من المحطات",
    signupReceived: "وصلت التفاصيل",
    signupOnList: "أنت على القائمة، {name}",
    signupReply:
      "صار رقمك عند Shadyn من أجل {trip}. يرد خلال يومين بالمواعيد وقائمة العتاد وجواب صريح إن كان المسار يناسبك.",
    signupBack: "العودة إلى الرحلات",
    signupFallbackTrip: "القائمة",
    signupHeadingFallback: "رحلة قادمة",
    fieldName: "الاسم",
    errorName: "قل لـ Shadyn كيف يناديك.",
    fieldCity: "المدينة",
    errorCity: "أضف المدينة التي تسكنها.",
    fieldAge: "العمر",
    errorAge: "أضف عمرك.",
    fieldEmail: "البريد، اختياري",
    errorEmail: "هذا البريد لا يبدو صحيحاً.",
    fieldPhone: "رقم الهاتف",
    errorPhone: "أضف رقماً يمكنه التواصل معك عليه.",
    fieldTrip: "الرحلة المطلوبة",
    tripEither: "لست متأكداً بعد، أي رحلة",
    signupSendFail: "لم يُرسل الطلب. حاول مرة أخرى.",
    signupOffline: "القائمة غير متاحة الآن. حاول بعد دقيقة.",
    signupPick: "اختر رحلة من القائمة.",
    sending: "جارٍ الإرسال",
    sendDetails: "أرسل تفاصيلي",
    signupNote: "بلا دفع، بلا رسائل مزعجة، رد واحد",
    missingKicker: "خارج الخريطة",
    missingTitle: "لا مسار هنا",
    missingBody: "هذه الصفحة ليست من الدفتر. الرحلات التي يقودها Shadyn على الصفحة الأولى.",
    missingBack: "العودة إلى الرحلات",
    errorKicker: "تغيّر الطقس",
    errorTitle: "لم تُحمَّل هذه الصفحة",
    errorBody: "حدث خلل في الطريق إلى هنا. أعد التحميل، أو ارجع إلى الصفحة الأولى.",
    errorRetry: "حاول مرة أخرى",
    errorHome: "الصفحة الأولى",
  },
} as const;

export type MessageKey = keyof typeof messages.en;

const _arabicCoversEnglish: Record<MessageKey, string> = messages.ar;
void _arabicCoversEnglish;

export function parseLocale(value: string | null | undefined): Locale {
  return value === "ar" ? "ar" : "en";
}

export function translate(locale: Locale, key: MessageKey): string {
  return messages[locale][key];
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

export function writeLangCookie(locale: Locale) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LANG_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export const pageMeta = {
  "/": { title: "homeTitle", description: "homeDescription" },
  "/about": { title: "aboutTitle", description: "aboutDescription" },
  "/upcoming-trips": { title: "tripsTitle", description: "tripsDescription" },
} as const satisfies Record<string, { title: MessageKey; description: MessageKey }>;

export function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}
