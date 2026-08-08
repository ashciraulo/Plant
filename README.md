# Plant Care Tracker

A self-hosted dashboard for tracking when to water and fertilise your
plants, with care schedules pre-filled from a plant-data lookup and daily
push reminders to your phone.

This repo is currently a **scaffold**: project structure, config, DB
schema, and route/function signatures are in place, but several core
pieces are stubbed with `TODO` comments (see "What's left to build"
below). It's meant to be opened in an editor with a coding assistant to
finish the implementation.

## Stack

- **Backend:** Node.js + Express
- **Database:** SQLite (via `better-sqlite3`), file-based, persisted as a
  Docker volume
- **Plant data lookup:** [Perenual API](https://perenual.com/docs/api)
  (free tier, needs an API key) for watering guidance, falling back to a
  small built-in dataset (`src/services/localPlantDataset.js`) of common
  houseplants so the app still works without a key
- **Push notifications:** [ntfy](https://ntfy.sh) — free, no account
  needed, topic-based HTTP push to the ntfy phone app
- **Packaging:** Docker + Docker Compose, meant to run on a machine at
  home (Raspberry Pi, NAS, old PC, etc.)
- **Frontend:** plain HTML/CSS/JS, no build step, served as static files
  by Express

## Project layout

```
src/
  server.js              Express app entrypoint
  db.js                  SQLite connection + schema
  routes/
    plants.js             REST API for plants (CRUD + water/fertilize actions)
  services/
    plantLookup.js         Perenual API integration + fallback to local dataset
    localPlantDataset.js   Curated fallback care-interval data
    notify.js              ntfy push notification sender
    scheduler.js           Daily cron job that checks due plants and notifies
  utils/
    dates.js               Date-math helpers (next due date, overdue/due-today/upcoming)
public/
  index.html              Dashboard page
  style.css
  app.js                  Frontend logic (fetch/render plants, forms, actions)
data/                     SQLite DB lives here (gitignored, Docker volume)
```

## Data model

Table `plants` (see `src/db.js` for the full schema):

| column | notes |
|---|---|
| `name` | e.g. "Dwarf lemon tree" |
| `species` | free text used for the care lookup, e.g. "Meyer lemon" |
| `location` | free text, e.g. "Outside", "Patio", "Inside - living room" |
| `watering_interval_days` / `fertilizing_interval_days` | in days |
| `watering_source` / `fertilizing_source` | `'auto'` or `'manual'` — set to `'manual'` whenever the user edits the interval directly, so future re-lookups don't clobber a manual override |
| `last_watered_at` / `last_fertilized_at` | ISO date, updated by the "watered/fertilized today" buttons |

Next watering/fertilizing date = `last_*_at + *_interval_days`, computed
on read (see `withComputedDates` in `src/routes/plants.js`), not stored.

## API (see `src/routes/plants.js` for full spec + TODOs)

- `GET /api/plants` — list plants with computed next-due dates & status
- `POST /api/plants/lookup` — preview a care-info lookup (`{ query }`)
  without saving, used by the add-plant form
- `POST /api/plants` — add a plant (auto-looks-up intervals unless manual
  values are supplied in the body)
- `PUT /api/plants/:id` — edit a plant / manually override intervals
- `DELETE /api/plants/:id`
- `POST /api/plants/:id/water` / `POST /api/plants/:id/fertilize` — log
  today's watering/fertilizing

## What's left to build

The scaffold boots and serves a page, but these are stubbed with `TODO`
comments and need real implementations:

1. **`src/services/plantLookup.js`** — wire up the actual Perenual API
   calls (species search → species details), parse
   `watering_general_benchmark` / `watering` into a day interval, and
   decide a heuristic for fertilizing interval (Perenual doesn't expose
   this directly on the free tier).
2. **`src/routes/plants.js`** — implement `POST /`, `PUT /:id`,
   `POST /:id/water`, `POST /:id/fertilize` against the DB.
3. **`src/services/scheduler.js`** — implement `checkAndSendReminders()`:
   find plants due/overdue, dedupe against `reminder_log`, call
   `notify.js`.
4. **`public/`** — build the actual dashboard UI (plant list table with
   color-coded due dates, add/edit plant form with the lookup-then-edit
   flow, quick "watered/fertilized today" buttons).

## Running it

1. Copy `.env.example` to `.env` and fill in:
   - `PERENUAL_API_KEY` (optional — get one free at perenual.com; app
     works without it via the local dataset fallback)
   - `NTFY_TOPIC` (optional — pick any unique topic name, subscribe to it
     in the ntfy app on your phone)
2. `docker compose up --build`
3. Visit `http://<home-server-ip>:3000`

For local dev without Docker: `npm install && npm run dev` (uses
`node --watch`).

## Notes / decisions made so far

- ntfy chosen over Pushover/Gotify for zero-cost, zero-account setup —
  can swap to self-hosted ntfy or Gotify later by only touching
  `src/services/notify.js`.
- Perenual chosen for plant lookups; local dataset fallback means the app
  is still useful without an API key, and the same fallback path covers
  species Perenual doesn't recognize.
- SQLite chosen for zero-ops persistence on a home server — no separate
  DB container needed.
