// SQLite setup and schema for the Plant Care Tracker.
//
// Uses better-sqlite3 (synchronous, no async ceremony needed for a
// single-user home app). Schema is created on boot with
// `CREATE TABLE IF NOT EXISTS`, so no separate migration step is needed
// for v1 — if you add columns later, add an `ALTER TABLE ... ADD COLUMN`
// guarded by a check, or introduce a tiny migrations table.

const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'plants.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS plants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,                 -- e.g. "Dwarf lemon tree"
    species TEXT,                       -- e.g. "Citrus x meyeri" or common name used for lookup
    location TEXT,                      -- free text, e.g. "Outside", "Patio", "Inside - living room"

    watering_interval_days INTEGER NOT NULL,
    fertilizing_interval_days INTEGER NOT NULL,

    -- 'auto' = came from a lookup (Perenual or local dataset), 'manual' = user override
    watering_source TEXT NOT NULL DEFAULT 'manual',
    fertilizing_source TEXT NOT NULL DEFAULT 'manual',

    last_watered_at TEXT,               -- ISO date (YYYY-MM-DD)
    last_fertilized_at TEXT,            -- ISO date (YYYY-MM-DD)

    notes TEXT,
    lookup_raw_json TEXT,               -- last raw lookup response, kept for debugging/re-review
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- Log of reminders already sent so the daily cron doesn't spam the same
  -- plant/event twice in one day.
  CREATE TABLE IF NOT EXISTS reminder_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plant_id INTEGER NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,                 -- 'watering' | 'fertilizing'
    sent_on TEXT NOT NULL,              -- ISO date
    UNIQUE(plant_id, kind, sent_on)
  );
`);

module.exports = db;
