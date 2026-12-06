-- Extra homepage photos, and the bytes for pictures uploaded in admin.

CREATE TABLE IF NOT EXISTS section_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  section_id TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  src TEXT NOT NULL,
  alt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_section_photos_section
  ON section_photos (section_id, sort_order);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  bytes BLOB NOT NULL
);
