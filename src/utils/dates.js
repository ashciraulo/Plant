// Small date-math helpers shared by the API routes and the scheduler.
// Everything works in whole days (YYYY-MM-DD strings) — the app doesn't
// need time-of-day precision.

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * @param {string} isoDate - 'YYYY-MM-DD'
 * @param {number} days
 * @returns {string} 'YYYY-MM-DD'
 */
function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Days between two ISO dates (b - a). Negative means `a` is after `b`.
 */
function diffDays(a, b) {
  const da = new Date(`${a}T00:00:00Z`);
  const db_ = new Date(`${b}T00:00:00Z`);
  return Math.round((db_ - da) / (1000 * 60 * 60 * 24));
}

/**
 * @returns {'overdue'|'due_today'|'upcoming'}
 */
function dueStatus(nextDateISO, today = todayISO()) {
  const diff = diffDays(today, nextDateISO);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'due_today';
  return 'upcoming';
}

module.exports = { todayISO, addDays, diffDays, dueStatus };
