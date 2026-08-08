// Plant care lookup: tries the Perenual API first (if PERENUAL_API_KEY is
// set), falls back to the local dataset (localPlantDataset.js) otherwise
// or on any API error/no-match. Result is always marked with a `source`
// so the UI can show "auto (Perenual)" / "auto (local estimate)" and let
// the user override it.
//
// Perenual docs: https://perenual.com/docs/api
//   1. GET  /api/v2/species-list?key=...&q=<search text>   -> find species id
//   2. GET  /api/v2/species/details/{id}?key=...           -> get care details
//
// Perenual gives a `watering` category (e.g. "Frequent"/"Average"/"Minimum")
// and sometimes a `watering_general_benchmark` object like
// { value: "5-7", unit: "days" }. It does NOT reliably provide a fertilizing
// interval — that field needs a heuristic (see TODO below) since the API
// doesn't expose one directly on the free tier.
//
// TODO (implementation session):
//   - Fill in parsing of the real Perenual response shape (verify against
//     a live call — field names have changed across API versions).
//   - Decide the fertilizing heuristic: e.g. derive from `cycle` (annual vs
//     perennial) and `watering` category, or just default to 30 days and
//     rely on manual override.
//   - Add response caching (species-list lookups are rate-limited on the
//     free tier).

const { lookupLocal } = require('./localPlantDataset');

const PERENUAL_BASE_URL = 'https://perenual.com/api/v2';

/**
 * @param {string} query - plant name/species text entered by the user
 * @returns {Promise<{
 *   common_name: string,
 *   watering_interval_days: number,
 *   fertilizing_interval_days: number,
 *   source: 'perenual' | 'local' ,
 *   raw: object | null
 * }>}
 */
async function lookupPlantCare(query) {
  const apiKey = process.env.PERENUAL_API_KEY;

  if (apiKey) {
    try {
      const result = await lookupPerenual(query, apiKey);
      if (result) return result;
    } catch (err) {
      console.error('[plantLookup] Perenual lookup failed, falling back to local dataset:', err.message);
    }
  }

  const local = lookupLocal(query);
  return {
    common_name: local.common_name,
    watering_interval_days: local.watering_interval_days,
    fertilizing_interval_days: local.fertilizing_interval_days,
    source: 'local',
    raw: null,
  };
}

/**
 * @param {string} query
 * @param {string} apiKey
 * @returns {Promise<object|null>} null if no species match found
 */
async function lookupPerenual(query, apiKey) {
  // TODO: implement + verify against the live API.
  //
  // const listRes = await fetch(
  //   `${PERENUAL_BASE_URL}/species-list?key=${apiKey}&q=${encodeURIComponent(query)}`
  // );
  // const listJson = await listRes.json();
  // const first = listJson?.data?.[0];
  // if (!first) return null;
  //
  // const detailsRes = await fetch(
  //   `${PERENUAL_BASE_URL}/species/details/${first.id}?key=${apiKey}`
  // );
  // const details = await detailsRes.json();
  //
  // const watering_interval_days = parseWateringBenchmark(details.watering_general_benchmark)
  //   ?? wateringCategoryToDays(details.watering);
  //
  // return {
  //   common_name: details.common_name || first.common_name || query,
  //   watering_interval_days,
  //   fertilizing_interval_days: estimateFertilizingDays(details),
  //   source: 'perenual',
  //   raw: details,
  // };

  throw new Error('Perenual lookup not yet implemented');
}

module.exports = { lookupPlantCare, PERENUAL_BASE_URL };
