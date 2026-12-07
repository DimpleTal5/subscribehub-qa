// Custom fixtures: every test just asks for what it needs.
//   session  - Salesforce token + URL for the current ENV (per worker)
//   sf       - authenticated REST API client (per worker)
//   cleanup  - register records; they are deleted automatically after the test
//   baseURL  - the Lightning URL, so tests can use short paths like '/lightning/o/Account/new'
const base = require('@playwright/test');
const { getSfSession, toLightningUrl } = require('../utils/sfAuth');
const { SalesforceApi } = require('../utils/salesforceApi');

const test = base.test.extend({
  session: [
    async ({}, use) => {
      await use(getSfSession());
    },
    { scope: 'worker' },
  ],

  sf: [
    async ({ session }, use) => {
      const api = await SalesforceApi.create(session);
      await use(api);
      await api.dispose();
    },
    { scope: 'worker' },
  ],

  baseURL: async ({ session }, use) => {
    await use(toLightningUrl(session.instanceUrl));
  },

  cleanup: async ({ sf }, use) => {
    const created = [];
    await use({ track: (sobject, id) => created.push({ sobject, id }) });
    // newest first: children (Opportunity) are removed before parents (Account)
    for (const rec of created.reverse()) {
      await sf.deleteRecord(rec.sobject, rec.id).catch(() => {});
    }
  },
});

module.exports = { test, expect: base.expect };
