// REST API for plants. Mounted at /api/plants in server.js.
//
// Endpoints (spec for the implementation session — some are stubbed):
//   GET    /api/plants            list all plants with computed next-due dates
//   POST   /api/plants            add a plant (runs auto-lookup unless manual
//                                  intervals are provided in the body)
//   GET    /api/plants/:id        get one plant
//   PUT    /api/plants/:id        update a plant (used for manual overrides,
//                                  renaming, changing location, etc.)
//   DELETE /api/plants/:id        remove a plant
//   POST   /api/plants/:id/water       mark watered today (sets last_watered_at)
//   POST   /api/plants/:id/fertilize   mark fertilized today
//   POST   /api/plants/lookup     preview a care-info lookup without saving
//                                  (body: { query: string }) — used by the
//                                  "add plant" form to show suggested
//                                  intervals before the user confirms/edits
//                                  them.
//
// TODO (implementation session): implement each handler against `db`
// (src/db.js), using helpers from `src/utils/dates.js` to compute
// next_watering_at / next_fertilizing_at on the way out, and
// `src/services/plantLookup.js` for the lookup endpoint + POST /.

const express = require('express');
const db = require('../db');
const { lookupPlantCare } = require('../services/plantLookup');
const { addDays, dueStatus } = require('../utils/dates');

const router = express.Router();

function withComputedDates(plant) {
  const next_watering_at = plant.last_watered_at
    ? addDays(plant.last_watered_at, plant.watering_interval_days)
    : null;
  const next_fertilizing_at = plant.last_fertilized_at
    ? addDays(plant.last_fertilized_at, plant.fertilizing_interval_days)
    : null;

  return {
    ...plant,
    next_watering_at,
    next_fertilizing_at,
    watering_status: next_watering_at ? dueStatus(next_watering_at) : 'unknown',
    fertilizing_status: next_fertilizing_at ? dueStatus(next_fertilizing_at) : 'unknown',
  };
}

router.get('/', (req, res) => {
  const plants = db.prepare('SELECT * FROM plants ORDER BY name').all();
  res.json(plants.map(withComputedDates));
});

router.post('/lookup', async (req, res) => {
  const { query } = req.body || {};
  if (!query) return res.status(400).json({ error: 'query is required' });
  try {
    const result = await lookupPlantCare(query);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: 'Lookup failed', detail: err.message });
  }
});

router.post('/', async (req, res) => {
  // TODO: implement.
  // - Read name/species/location from req.body.
  // - If req.body.watering_interval_days / fertilizing_interval_days are
  //   provided, treat as manual overrides (source = 'manual').
  // - Otherwise call lookupPlantCare(species || name) and use its result
  //   (source = 'perenual' | 'local').
  // - Default last_watered_at / last_fertilized_at to today unless given.
  // - INSERT INTO plants ... and return the created row (withComputedDates).
  res.status(501).json({ error: 'Not implemented yet' });
});

router.get('/:id', (req, res) => {
  const plant = db.prepare('SELECT * FROM plants WHERE id = ?').get(req.params.id);
  if (!plant) return res.status(404).json({ error: 'Not found' });
  res.json(withComputedDates(plant));
});

router.put('/:id', (req, res) => {
  // TODO: implement partial update (name/species/location/intervals/notes).
  // Setting watering_interval_days or fertilizing_interval_days here should
  // also set the corresponding *_source to 'manual'.
  res.status(501).json({ error: 'Not implemented yet' });
});

router.delete('/:id', (req, res) => {
  const info = db.prepare('DELETE FROM plants WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

router.post('/:id/water', (req, res) => {
  // TODO: implement — set last_watered_at = today (or req.body.date if
  // provided, for logging a past watering), bump updated_at.
  res.status(501).json({ error: 'Not implemented yet' });
});

router.post('/:id/fertilize', (req, res) => {
  // TODO: implement — same as /water but for last_fertilized_at.
  res.status(501).json({ error: 'Not implemented yet' });
});

module.exports = router;
