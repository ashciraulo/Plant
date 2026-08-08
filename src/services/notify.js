// Push notifications via ntfy (https://ntfy.sh). No API key needed — just
// pick a topic name (treat it as a shared secret; anyone who knows the
// topic can read it on the public server unless you self-host ntfy) and
// subscribe to it in the ntfy app on your phone.
//
// Sending a notification is a plain HTTP POST with the message as the
// body, so this has no SDK dependency.

const NTFY_SERVER = process.env.NTFY_SERVER || 'https://ntfy.sh';
const NTFY_TOPIC = process.env.NTFY_TOPIC;

/**
 * @param {{ title: string, message: string, priority?: 'min'|'low'|'default'|'high'|'urgent', tags?: string[] }} opts
 */
async function sendNotification({ title, message, priority = 'default', tags = ['seedling'] }) {
  if (!NTFY_TOPIC) {
    console.log(`[notify] NTFY_TOPIC not set, skipping push. Would have sent: "${title}" - ${message}`);
    return { skipped: true };
  }

  const url = `${NTFY_SERVER.replace(/\/$/, '')}/${NTFY_TOPIC}`;

  // TODO (implementation session): wrap in try/catch with retry/backoff,
  // and confirm ntfy's header-based API matches what's used here (Title/
  // Priority/Tags headers vs. JSON publish endpoint — see ntfy docs:
  // https://docs.ntfy.sh/publish/).
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Title: title,
      Priority: priority,
      Tags: tags.join(','),
    },
    body: message,
  });

  if (!res.ok) {
    throw new Error(`ntfy publish failed: ${res.status} ${res.statusText}`);
  }

  return { skipped: false };
}

module.exports = { sendNotification };
