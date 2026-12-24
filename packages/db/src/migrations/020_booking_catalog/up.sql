-- Booking (BK-1): what the practice offers and when it is open.
-- Both lists are seeded here, not edited on the site: changing either later
-- is a new migration (specs/epics/dental-bookings-booking/design.md).
-- Owner: app

-- One row per treatment. `slug` is the short name used in addresses
-- (/book/<slug>). `minutes` is the length, in whole 15-minute steps, because
-- the diary is cut into 15-minute pieces. `price_from` is in the currency's
-- minor unit (pence), so prices are never rounded. `position` is the order
-- patients see them in.
CREATE TABLE IF NOT EXISTS treatments (
  slug        TEXT PRIMARY KEY CHECK (slug GLOB '[a-z0-9]*' AND slug NOT GLOB '*[^a-z0-9-]*'),
  name        TEXT NOT NULL,
  minutes     INTEGER NOT NULL CHECK (minutes > 0 AND minutes % 15 = 0),
  price_from  INTEGER NOT NULL CHECK (price_from >= 0),
  position    INTEGER NOT NULL UNIQUE
);

-- One row per day of the week the practice is open; a day with no row is
-- closed. `weekday` counts from Sunday = 0 (as SQLite's strftime('%w') and
-- JavaScript's getDay do). Times are the practice's local time, 'HH:MM'.
CREATE TABLE IF NOT EXISTS opening_hours (
  weekday  INTEGER PRIMARY KEY CHECK (weekday BETWEEN 0 AND 6),
  opens    TEXT NOT NULL CHECK (opens GLOB '[0-2][0-9]:[0-5][0-9]'),
  closes   TEXT NOT NULL CHECK (closes GLOB '[0-2][0-9]:[0-5][0-9]' AND closes > opens)
);

-- PLACEHOLDERS until the practice confirms its list, lengths and prices
-- (risks-and-open-questions.md, question 1).
INSERT OR IGNORE INTO treatments (slug, name, minutes, price_from, position) VALUES
  ('check-up', 'Check-up', 30, 4500, 1),
  ('hygienist-clean', 'Hygienist clean', 45, 6500, 2),
  ('filling', 'Filling', 60, 12000, 3),
  ('whitening', 'Whitening', 90, 25000, 4);

-- PLACEHOLDERS until the practice confirms its hours (question 2):
-- Monday to Friday, 09:00 to 17:00, no break.
INSERT OR IGNORE INTO opening_hours (weekday, opens, closes) VALUES
  (1, '09:00', '17:00'),
  (2, '09:00', '17:00'),
  (3, '09:00', '17:00'),
  (4, '09:00', '17:00'),
  (5, '09:00', '17:00');
