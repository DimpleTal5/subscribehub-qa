// Gets an access token for the target org from the Salesforce CLI you already logged in with.
// Newer CLI versions REDACT the token in `sf org display`, so we try, in order:
//   1) SF_ACCESS_TOKEN + SF_INSTANCE_URL env vars (CI)
//   2) `sf org display --json` for url/username, token if not redacted
//   3) `sf org auth show-access-token --json`
//   4) `sf org open --url-only --json` (the frontdoor URL contains the session id)
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { getEnv } = require('../config/environments');

const AUTH_DIR = path.join(__dirname, '..', '.auth');
const MAX_CACHE_MS = 20 * 60 * 1000;
// Salesforce session tokens look like: 00D<orgId>!<random>
const TOKEN_RE = /00D[A-Za-z0-9]{12,15}![A-Za-z0-9._\-]+/;

function run(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  } catch (e) {
    const out = (e.stdout || '').toString();
    if (out.includes('{')) return out; // CLI printed JSON but exited non-zero: still usable
    throw new Error(`Command failed: ${cmd}\n${(e.stderr || '').toString()}\n${out}`);
  }
}

function parseJson(text) {
  return JSON.parse(text.slice(text.indexOf('{')));
}

function extractToken(text) {
  const m = decodeURIComponent(text).match(TOKEN_RE);
  return m ? m[0] : null;
}

function findOrgInList(alias) {
  const data = parseJson(run('sf org list --all --json')).result || {};
  for (const list of Object.values(data)) {
    if (!Array.isArray(list)) continue;
    const hit = list.find((o) => o && o.alias === alias);
    if (hit && hit.instanceUrl) return { instanceUrl: hit.instanceUrl, username: hit.username };
  }
  return null;
}

function readFromCli(alias) {
  let info = null;
  let displayError = '';
  try {
    const json = parseJson(run(`sf org display --target-org ${alias} --json`));
    if (json.result) info = json.result;
    else displayError = json.message || JSON.stringify(json).slice(0, 300);
  } catch (e) {
    displayError = e.message;
  }

  let token = info ? extractToken(JSON.stringify(info)) : null;
  let instanceUrl = (info && info.instanceUrl) || process.env.SF_INSTANCE_URL || null;
  let username = (info && info.username) || null;

  if (!instanceUrl || !username) {
    try {
      const hit = findOrgInList(alias);
      if (hit) {
        instanceUrl = instanceUrl || hit.instanceUrl;
        username = username || hit.username;
      }
    } catch (_) {
      /* fall through to the error below */
    }
  }

  let openOut = '';
  const attempts = [
    `sf org auth show-access-token --target-org ${alias} --json`,
    `sf org open --target-org ${alias} --url-only --json`,
  ];
  for (const cmd of attempts) {
    if (token) break;
    try {
      const out = run(cmd);
      if (cmd.includes('org open')) openOut = out;
      token = extractToken(out);
    } catch (_) {
      /* try the next strategy */
    }
  }

  if (!instanceUrl && openOut) {
    try {
      instanceUrl = new URL(parseJson(openOut).result.url).origin;
    } catch (_) {
      /* ignore */
    }
  }

  if (!token) {
    throw new Error(
      `Connected to "${alias}" but could not obtain an access token from the CLI.\n` +
        `Run:  sf org auth show-access-token --target-org ${alias}\n` +
        `and send the output with the token masked.`
    );
  }
  if (!instanceUrl) {
    throw new Error(
      `Got a token for "${alias}" but could not find the org URL (sf org display said: ${displayError || 'no result'}).\n` +
        `Workaround: add this line to .env:  SF_INSTANCE_URL=https://YOUR-DOMAIN.develop.my.salesforce.com`
    );
  }
  return { accessToken: token, instanceUrl: instanceUrl.replace(/\/$/, ''), username: username || alias };
}

function getSfSession({ force = false } = {}) {
  if (process.env.SF_ACCESS_TOKEN && process.env.SF_INSTANCE_URL) {
    return {
      accessToken: process.env.SF_ACCESS_TOKEN,
      instanceUrl: process.env.SF_INSTANCE_URL.replace(/\/$/, ''),
      username: process.env.SF_USERNAME || 'token-user',
    };
  }

  const env = getEnv();
  const cacheFile = path.join(AUTH_DIR, `session-${env.name}.json`);

  if (!force && fs.existsSync(cacheFile)) {
    const age = Date.now() - fs.statSync(cacheFile).mtimeMs;
    if (age < MAX_CACHE_MS) return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  }

  // A cheap query makes the CLI refresh an expired token before we read it.
  try {
    run(`sf data query --query "SELECT Id FROM Organization LIMIT 1" --target-org ${env.alias}`);
  } catch (_) {
    /* warm-up only */
  }

  const session = readFromCli(env.alias);
  fs.mkdirSync(AUTH_DIR, { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify(session));
  return session;
}

// Lightning UI lives on *.lightning.force.com, the API on *.my.salesforce.com
function toLightningUrl(instanceUrl) {
  if (process.env.SF_LIGHTNING_URL) return process.env.SF_LIGHTNING_URL.replace(/\/$/, '');
  return instanceUrl.replace('.my.salesforce.com', '.lightning.force.com');
}

module.exports = { getSfSession, toLightningUrl };