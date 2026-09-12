/**
 * One-shot purge of legacy todo → Google Calendar EVENTS.
 *
 * Todos now mirror to Google Tasks only (never calendar events). Earlier
 * versions also pushed a calendar event per todo, leaving duplicates. These
 * stray events carry the `neupcTodoId` private extended property; this script
 * finds and deletes them in each connected member's primary calendar, then
 * clears any lingering `gcal_event_id` in the DB. Google Tasks are untouched.
 *
 * Run: node scripts/purge-legacy-todo-events.mjs [--dry-run]
 */

import { readFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';
import { google } from 'googleapis';

const DRY_RUN = process.argv.includes('--dry-run');
const TODO_MARKER = 'neupcTodoId';

// Load .env.local (the app's env) without extra deps.
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const SUPABASE_URL =
  process.env.SUPABASE_URL || 'http://127.0.0.1:54321';
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
const CLIENT_ID = process.env.AUTH_GOOGLE_ID;
const CLIENT_SECRET = process.env.AUTH_GOOGLE_SECRET;

if (!SERVICE_KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Missing AUTH_GOOGLE_ID or AUTH_GOOGLE_SECRET');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  const { data: conns, error } = await supabase
    .from('google_calendar_connections')
    .select('user_id, google_email, calendar_id, refresh_token')
    .not('refresh_token', 'is', null);
  if (error) throw error;

  let totalDeleted = 0;

  for (const conn of conns || []) {
    const auth = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET);
    auth.setCredentials({ refresh_token: conn.refresh_token });
    const calendar = google.calendar({ version: 'v3', auth });
    const calendarId = conn.calendar_id || 'primary';
    const who = conn.google_email || conn.user_id;

    let pageToken;
    let userDeleted = 0;
    try {
      do {
        // Google has no "property exists" filter (and no wildcard value), so
        // page through all events and match the marker ourselves.
        const { data } = await calendar.events.list({
          calendarId,
          timeMin: '2000-01-01T00:00:00Z', // sweep the whole calendar
          singleEvents: false, // match recurring masters, not expansions
          maxResults: 250,
          showDeleted: false,
          pageToken,
        });
        for (const ev of data.items || []) {
          if (ev.status === 'cancelled') continue;
          if (!ev.extendedProperties?.private?.[TODO_MARKER]) continue;
          console.log(
            `[${DRY_RUN ? 'DRY' : 'DELETE'}] ${who}: "${ev.summary || '(no title)'}" (${ev.id})`
          );
          if (!DRY_RUN) {
            await calendar.events
              .delete({ calendarId, eventId: ev.id })
              .catch((e) => {
                if (e?.code !== 404 && e?.code !== 410) throw e;
              });
          }
          userDeleted++;
        }
        pageToken = data.nextPageToken;
      } while (pageToken);
    } catch (e) {
      console.error(`  ! ${who}: ${e?.message}`);
    }

    totalDeleted += userDeleted;
    console.log(`  ${who}: ${userDeleted} event(s)`);
  }

  // Clear any lingering DB references regardless (the events are gone).
  if (!DRY_RUN) {
    const { error: upErr } = await supabase
      .from('todos')
      .update({ gcal_event_id: null })
      .not('gcal_event_id', 'is', null);
    if (upErr) console.error('clear gcal_event_id:', upErr.message);
  }

  console.log(
    `\nDone. ${totalDeleted} legacy event(s) ${DRY_RUN ? 'would be' : 'were'} deleted.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
