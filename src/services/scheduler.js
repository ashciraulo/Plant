// Daily cron job that checks which plants are due (or overdue) for
// watering/fertilizing and pushes a reminder via notify.js. Dedupes using
// the reminder_log table so a restart mid-day doesn't double-send.
//
// TODO (implementation session):
//   - Query `plants`, compute next_due = last_watered_at + watering_interval_days
//     (and same for fertilizing) using day-granularity date math.
//   - For each plant due today or overdue, check reminder_log for an
//     existing (plant_id, kind, sent_on=today) row before sending.
//   - After a successful send, INSERT INTO reminder_log ... (ignore on
//     conflict, see UNIQUE constraint in db.js).
//   - Consider batching into a single notification ("3 plants need water
//     today: ...") instead of one push per plant.

const cron = require('node-cron');
const db = require('../db');
const { sendNotification } = require('./notify');

function startScheduler() {
  const schedule = process.env.REMINDER_CRON || '0 8 * * *';

  cron.schedule(schedule, async () => {
    console.log('[scheduler] Running daily reminder check...');
    try {
      await checkAndSendReminders();
    } catch (err) {
      console.error('[scheduler] Reminder check failed:', err);
    }
  });

  console.log(`[scheduler] Daily reminder check scheduled: "${schedule}"`);
}

async function checkAndSendReminders() {
  // TODO: implement — see notes above. Left as a stub so `docker compose up`
  // boots cleanly and logs a heartbeat without crashing before this is
  // filled in.
  const plantCount = db.prepare('SELECT COUNT(*) AS n FROM plants').get().n;
  console.log(`[scheduler] (stub) ${plantCount} plant(s) in DB — reminder logic not yet implemented.`);
}

module.exports = { startScheduler, checkAndSendReminders };
