-- Homepage sections and upcoming trips. Seeded with the copy that shipped
-- on the static site. INSERT guards on content_seed so a later run does not
-- put deleted trips or edited sentences back.

CREATE TABLE IF NOT EXISTS content_seed (
  id TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS site_sections (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  label TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  title_secondary TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  kicker TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  caption_secondary TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT '',
  cta_href TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  image_alt TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS trips (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  name TEXT NOT NULL,
  route TEXT NOT NULL,
  dates TEXT NOT NULL,
  destination TEXT NOT NULL,
  summary TEXT NOT NULL,
  included_json TEXT NOT NULL,
  not_included_json TEXT NOT NULL,
  specs_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trip_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  src TEXT NOT NULL,
  alt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_trip_photos_trip
  ON trip_photos (trip_id, sort_order);

INSERT INTO site_sections (
  id, sort_order, label, title, title_secondary, body, kicker, caption, caption_secondary,
  cta_label, cta_href, image_url, image_alt, video_url
)
SELECT
  'hero', 0, 'Hero', 'Outside', 'With Shadyn',
  'Guided hikes in South Africa and the Swiss Alps. Eight people, long days, no bus tours.',
  '', '', '',
  'See upcoming trips', '/upcoming-trips',
  '/assets/hero-still.jpg', 'Two hikers on a cliff path above a rough sea',
  '/assets/hero-loop.mp4'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO site_sections (
  id, sort_order, label, title, title_secondary, body, kicker, caption, caption_secondary,
  cta_label, cta_href, image_url, image_alt, video_url
)
SELECT
  'unique', 1, 'Unique destination', 'Unique Destination', '',
  'Somewhere the buses cannot reach. Shadyn walks the line months before you arrive, and only runs it when the route is right.',
  '', '', '',
  '', '',
  '/assets/unique-destination.jpg', 'Remote slot canyon opening onto a still glacial lake',
  ''
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO site_sections (
  id, sort_order, label, title, title_secondary, body, kicker, caption, caption_secondary,
  cta_label, cta_href, image_url, image_alt, video_url
)
SELECT
  'guide', 2, 'With a guide', 'With A Guide', '',
  'Every trip is led by Shadyn. He knows where the water is, when the weather turns, and which pass to skip when the cloud comes down.',
  '', '', '',
  '', '',
  '/assets/with-a-guide.jpg', 'Shadyn pointing out the route to two hikers on a ridge',
  ''
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO site_sections (
  id, sort_order, label, title, title_secondary, body, kicker, caption, caption_secondary,
  cta_label, cta_href, image_url, image_alt, video_url
)
SELECT
  'memories', 3, 'Life time memories', 'Life Time Memories', '',
  '',
  'Dinner at altitude, not the summit photo',
  'Camp above the valley, Dolomites',
  'Nobody photographs the summit',
  '', '',
  '/assets/lifetime-memories.jpg', 'Hikers sharing dinner from a stove at dusk above a valley',
  ''
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO site_sections (
  id, sort_order, label, title, title_secondary, body, kicker, caption, caption_secondary,
  cta_label, cta_href, image_url, image_alt, video_url
)
SELECT
  'upcoming', 4, 'Upcoming trips', 'Upcoming Trips', '',
  '',
  'Patagonia, Iceland, Dolomites, 2027',
  '', '',
  'Upcoming trips', '/upcoming-trips',
  '', '',
  ''
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trips (
  id, sort_order, name, route, dates, destination, summary, included_json, not_included_json, specs_json
)
SELECT
  'patagonia', 0, 'Patagonia', 'Torres del Paine traverse', '14 to 26 February 2027',
  'Torres del Paine, Chile',
  'Twelve days crossing the park on foot, with glacier lakes, granite towers and wind that never stops.',
  '["Park permits and camp bookings","All meals on the trail","Guide, first aid kit and satellite messenger","Transfer from Punta Arenas"]',
  '["Flights to Chile","Boots, pack and personal hiking gear","Travel insurance","Dinners in town before and after"]',
  '[{"label":"Length","value":"12 days"},{"label":"Group","value":"8 hikers"},{"label":"Grade","value":"Long days, heavy packs"}]'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trips (
  id, sort_order, name, route, dates, destination, summary, included_json, not_included_json, specs_json
)
SELECT
  'iceland', 1, 'Iceland', 'Highlands crossing', '8 to 17 June 2027',
  'Landmannalaugar to Thorsmork, Iceland',
  'Nine days across the highlands, between rhyolite ridges, hot rivers and black sand valleys.',
  '["Hut bookings and highland permits","Breakfast, lunch and dinner on the trail","Guide, river crossing kit and safety gear","Transfer from Reykjavik"]',
  '["Flights to Iceland","Sleeping bag and mattress","Travel insurance","Meals in Reykjavik"]',
  '[{"label":"Length","value":"9 days"},{"label":"Group","value":"8 hikers"},{"label":"Grade","value":"River crossings, long light"}]'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trips (
  id, sort_order, name, route, dates, destination, summary, included_json, not_included_json, specs_json
)
SELECT
  'dolomites', 2, 'Dolomites', 'Via ferrata week', '6 to 13 September 2027',
  'Cortina d''Ampezzo, Italy',
  'Eight days on the cables and ledges above Cortina, sleeping in huts below the limestone towers.',
  '["Hut bookings with half board","Harness and via ferrata lanyard hire","Guide on every exposed section","Local transfers in the valley"]',
  '["Flights to Venice","Boots and personal kit","Travel insurance","Cable car tickets"]',
  '[{"label":"Length","value":"8 days"},{"label":"Group","value":"6 hikers"},{"label":"Grade","value":"Exposed, harnessed"}]'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'patagonia', 0, '/assets/gallery/patagonia-1.jpg', 'Granite towers of Torres del Paine at first light'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'patagonia', 1, '/assets/gallery/patagonia-2.jpg', 'Glacier lake under a grey Patagonian sky'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'patagonia', 2, '/assets/gallery/patagonia-3.jpg', 'Wind-bent grass on the Patagonian steppe'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'iceland', 0, '/assets/gallery/iceland-1.jpg', 'Rhyolite highland ridge in Iceland'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'iceland', 1, '/assets/gallery/iceland-2.jpg', 'Waterfall dropping into a mossy Icelandic gorge'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'iceland', 2, '/assets/gallery/iceland-3.jpg', 'Steam rising from a geothermal valley'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'dolomites', 0, '/assets/gallery/dolomites-1.jpg', 'Via ferrata cable line on a Dolomites ridge'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'dolomites', 1, '/assets/gallery/dolomites-2.jpg', 'Limestone towers above Cortina'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT INTO trip_photos (trip_id, sort_order, src, alt)
SELECT 'dolomites', 2, '/assets/gallery/dolomites-3.jpg', 'Alpine hut on a Dolomites meadow'
WHERE NOT EXISTS (SELECT 1 FROM content_seed WHERE id = 'site-content-v1');

INSERT OR IGNORE INTO content_seed (id) VALUES ('site-content-v1');
