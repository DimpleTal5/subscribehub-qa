// Runs once before the UI tests: logs the browser in and saves the session to .auth/<env>.json
const { test: setup, expect } = require('@playwright/test');
const path = require('path');
const { getSfSession, toLightningUrl } = require('../../utils/sfAuth');

const envName = (process.env.ENV || 'dev').toLowerCase();
const authFile = path.join(__dirname, '..', '..', '.auth', `${envName}.json`);

setup('authenticate to Salesforce', async ({ page }) => {
  const session = getSfSession();
  const lightning = toLightningUrl(session.instanceUrl);
  const mode = (process.env.AUTH_MODE || 'frontdoor').toLowerCase();

  if (mode === 'ui') {
    // Classic username/password login (may trigger an email verification code on a new device)
    await page.goto(`${session.instanceUrl}/`);
    await page.getByLabel('Username').fill(process.env.SF_USERNAME);
    await page.getByLabel('Password').fill(process.env.SF_PASSWORD);
    await page.getByRole('button', { name: 'Log In' }).click();
  } else {
    // Same mechanism as `sf org open`: the CLI token opens a browser session, so no password / MFA prompt.
    await page.goto(`${session.instanceUrl}/secur/frontdoor.jsp?sid=${encodeURIComponent(session.accessToken)}`);
  }

  await page.goto(`${lightning}/lightning/page/home`);
  await expect(page.getByRole('button', { name: 'App Launcher' })).toBeVisible({ timeout: 60_000 });
  await page.context().storageState({ path: authFile });
});
