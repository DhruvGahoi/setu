import { nanoid } from 'nanoid';
import { addHours } from 'date-fns';
import { insertLink, codeExists } from './db.js';

function formatSqlite(date) {
  return date.toISOString().replace('T', ' ').slice(0, 19);
}

function generateCode(retries = 5) {
  for (let i = 0; i < retries; i++) {
    const code = nanoid(6);
    if (!codeExists(code)) return code;
  }
  throw new Error('Failed to generate a unique short code after 5 retries.');
}

export function shortenUrl({ url, hours, scheduledAt, port = 3000 }) {
  try {
    new URL(url);
  } catch {
    throw new Error(`Invalid URL: "${url}"`);
  }

  const short_code = generateCode();

  let expires_at = null;
  if (hours != null) {
    expires_at = formatSqlite(addHours(new Date(), hours));
  }

  let scheduled_at = null;
  if (scheduledAt != null) {
    const parsed = new Date(scheduledAt);
    if (isNaN(parsed.getTime())) {
      throw new Error(`Invalid datetime for --scheduled-at: "${scheduledAt}". Use format: YYYY-MM-DDTHH:mm`);
    }
    scheduled_at = formatSqlite(parsed);
  }

  insertLink({
    original_url: url,
    short_code,
    expires_at,
    scheduled_at,
  });

  return {
    short_code,
    short_url: `http://localhost:${port}/${short_code}`,
    original_url: url,
    expires_at,
    scheduled_at,
    created_at: formatSqlite(new Date()),
  };
}
