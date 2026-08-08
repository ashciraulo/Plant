// Fallback plant-care dataset used when PERENUAL_API_KEY is not set, or
// when the Perenual lookup fails / finds no match. Keyed by simple keyword
// matching against the name/species the user typed (see plantLookup.js).
//
// Intervals are deliberately conservative averages — always shown to the
// user as editable/overridable before saving. Extend this list as you add
// plants that don't match well.
//
// TODO (implementation session): flesh this out with more species as
// needed. Keep `keywords` lowercase; matching is substring-based.

const DATASET = [
  {
    keywords: ['monstera', 'swiss cheese plant'],
    common_name: 'Monstera deliciosa',
    watering_interval_days: 7,
    fertilizing_interval_days: 30,
  },
  {
    keywords: ['devil\'s ivy', 'devils ivy', 'pothos', 'epipremnum'],
    common_name: "Devil's Ivy (Pothos)",
    watering_interval_days: 9,
    fertilizing_interval_days: 60,
  },
  {
    keywords: ['lemon tree', 'meyer lemon', 'citrus'],
    common_name: 'Dwarf Lemon Tree (Citrus)',
    watering_interval_days: 4,
    fertilizing_interval_days: 30,
  },
  {
    keywords: ['snake plant', 'sansevieria', 'dracaena trifasciata'],
    common_name: 'Snake Plant',
    watering_interval_days: 14,
    fertilizing_interval_days: 60,
  },
  {
    keywords: ['succulent', 'echeveria', 'cactus'],
    common_name: 'Succulent / Cactus',
    watering_interval_days: 14,
    fertilizing_interval_days: 60,
  },
  {
    keywords: ['fern', 'boston fern'],
    common_name: 'Fern',
    watering_interval_days: 3,
    fertilizing_interval_days: 30,
  },
  {
    keywords: ['orchid', 'phalaenopsis'],
    common_name: 'Orchid',
    watering_interval_days: 7,
    fertilizing_interval_days: 30,
  },
  {
    keywords: ['basil'],
    common_name: 'Basil',
    watering_interval_days: 2,
    fertilizing_interval_days: 21,
  },
  {
    keywords: ['tomato'],
    common_name: 'Tomato',
    watering_interval_days: 2,
    fertilizing_interval_days: 14,
  },
];

const GENERIC_DEFAULT = {
  common_name: 'Unknown plant',
  watering_interval_days: 7,
  fertilizing_interval_days: 30,
};

/**
 * @param {string} query - name or species text typed by the user
 * @returns {{common_name: string, watering_interval_days: number, fertilizing_interval_days: number, matched: boolean}}
 */
function lookupLocal(query) {
  const q = (query || '').toLowerCase();
  const match = DATASET.find((entry) => entry.keywords.some((k) => q.includes(k)));
  if (match) {
    return { ...match, matched: true };
  }
  return { ...GENERIC_DEFAULT, matched: false };
}

module.exports = { lookupLocal, DATASET, GENERIC_DEFAULT };
