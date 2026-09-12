/**
 * One-time script to get a new GOOGLE_MEET_REFRESH_TOKEN.
 *
 * Usage:  node scripts/get-meet-refresh-token.mjs
 *
 * Before running:
 *   Go to Google Cloud Console → APIs & Services → Credentials →
 *   your OAuth 2.0 Client ID → Authorized redirect URIs →
 *   add  http://localhost:4321
 *
 * Then run this script. It opens a local server on :4321, prints an auth URL,
 * you open it in the browser, consent, and it automatically captures the code
 * and prints the new refresh token.
 */

import http from 'http';
import { readFileSync, writeFileSync } from 'fs';

// Parse .env.local
const envFile = readFileSync('.env.local', 'utf8');
const env = Object.fromEntries(
  envFile
    .split('\n')
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const idx = l.indexOf('=');
      const k = l.slice(0, idx).trim();
      const v = l.slice(idx + 1).trim().replace(/^"(.*)"$/, '$1');
      return [k, v];
    })
);

const CLIENT_ID = env.AUTH_GOOGLE_ID;
const CLIENT_SECRET = env.AUTH_GOOGLE_SECRET;
const PORT = 4321;
const REDIRECT_URI = `http://localhost:${PORT}`;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('AUTH_GOOGLE_ID or AUTH_GOOGLE_SECRET not found in .env.local');
  process.exit(1);
}

const authUrl =
  `https://accounts.google.com/o/oauth2/v2/auth` +
  `?client_id=${encodeURIComponent(CLIENT_ID)}` +
  `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
  `&response_type=code` +
  `&scope=${encodeURIComponent('https://www.googleapis.com/auth/meetings.space.created')}` +
  `&access_type=offline` +
  `&prompt=consent`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error) {
    res.writeHead(400, { 'Content-Type': 'text/html' });
    res.end(`<h2>Error: ${error}</h2><p>Close this tab.</p>`);
    server.close();
    console.error('\nAuth denied:', error);
    process.exit(1);
  }

  if (!code) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<p>Waiting...</p>');
    return;
  }

  // Exchange code for tokens
  const params = new URLSearchParams({
    code,
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    redirect_uri: REDIRECT_URI,
    grant_type: 'authorization_code',
  });

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const data = await tokenRes.json();

  if (data.error) {
    res.writeHead(500, { 'Content-Type': 'text/html' });
    res.end(`<h2>Token exchange failed</h2><pre>${JSON.stringify(data, null, 2)}</pre>`);
    server.close();
    console.error('\nToken exchange failed:', data.error, data.error_description);
    process.exit(1);
  }

  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h2>✅ Done! You can close this tab.</h2>');
  server.close();

  console.log('\n✅ Success!\n');
  console.log('New refresh token:');
  console.log(data.refresh_token);
  console.log('\nUpdating .env.local...');

  // Update .env.local in place
  let updated = envFile;
  if (updated.includes('GOOGLE_MEET_REFRESH_TOKEN=')) {
    updated = updated.replace(
      /GOOGLE_MEET_REFRESH_TOKEN=.*/,
      `GOOGLE_MEET_REFRESH_TOKEN=${data.refresh_token}`
    );
  } else {
    updated += `\nGOOGLE_MEET_REFRESH_TOKEN=${data.refresh_token}\n`;
  }
  writeFileSync('.env.local', updated);
  console.log('.env.local updated. Restart your dev server.\n');
});

server.listen(PORT, () => {
  console.log(`\nLocal server started on http://localhost:${PORT}`);
  console.log('\n⚠️  First, make sure http://localhost:4321 is added as an');
  console.log('   Authorized Redirect URI in Google Cloud Console for your OAuth client.\n');
  console.log('Then open this URL in your browser:\n');
  console.log(authUrl);
  console.log('\nWaiting for redirect...\n');
});
