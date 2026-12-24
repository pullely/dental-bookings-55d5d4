-- Booking (BK-2): the diary. Both tables start empty; BK-3 writes to them.
-- (specs/epics/dental-bookings-booking/design.md, "What the database holds")
-- Owner: app

-- One row per booking. `date` is the practice's local date ('YYYY-MM-DD'),
-- `starts` and `ends` its local times ('HH:MM'), on 15-minute steps.
-- `reference` is the short code the patient quotes at the desk (made in BK-3).
CREATE TABLE IF NOT EXISTS bookings (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  reference       TEXT NOT NULL UNIQUE,
  treatment_slug  TEXT NOT NULL REFERENCES treatments (slug),
  date            TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  starts          TEXT NOT NULL CHECK (starts GLOB '[0-2][0-9]:[0-5][0-9]' AND CAST(substr(starts, 4, 2) AS INTEGER) % 15 = 0),
  ends            TEXT NOT NULL CHECK (ends GLOB '[0-2][0-9]:[0-5][0-9]' AND CAST(substr(ends, 4, 2) AS INTEGER) % 15 = 0 AND ends > starts),
  patient_name    TEXT NOT NULL CHECK (length(trim(patient_name)) > 0),
  patient_phone   TEXT NOT NULL CHECK (length(trim(patient_phone)) > 0),
  patient_email   TEXT NOT NULL CHECK (length(trim(patient_email)) > 0),
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- One row for every 15-minute piece of the day a booking covers. The primary
-- key is what stops double bookings: the database refuses a second claim on
-- the same piece of the same day ("Two people, one time" in design.md).
CREATE TABLE IF NOT EXISTS booked_slots (
  date        TEXT NOT NULL,
  starts      TEXT NOT NULL CHECK (starts GLOB '[0-2][0-9]:[0-5][0-9]' AND CAST(substr(starts, 4, 2) AS INTEGER) % 15 = 0),
  booking_id  INTEGER NOT NULL REFERENCES bookings (id),
  PRIMARY KEY (date, starts)
);

CREATE INDEX IF NOT EXISTS booked_slots_booking ON booked_slots (booking_id);
