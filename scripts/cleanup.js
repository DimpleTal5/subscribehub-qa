// Removes leftover test records (anything whose Name starts with QA_AUTO). Run: npm run clean:data
require('dotenv').config();
const { getSfSession } = require('../utils/sfAuth');
const { getEnv } = require('../config/environments');

(async () => {
  const s = getSfSession({ force: true });
  const v = getEnv().apiVersion;
  const headers = { Authorization: `Bearer ${s.accessToken}` };

  for (const sobject of ['Opportunity', 'Account']) {
    const q = encodeURIComponent(`SELECT Id FROM ${sobject} WHERE Name LIKE 'QA_AUTO%'`);
    const res = await fetch(`${s.instanceUrl}/services/data/${v}/query?q=${q}`, { headers });
    const body = await res.json();
    if (!Array.isArray(body.records)) throw new Error(JSON.stringify(body));
    for (const r of body.records) {
      await fetch(`${s.instanceUrl}/services/data/${v}/sobjects/${sobject}/${r.Id}`, { method: 'DELETE', headers });
    }
    console.log(`Deleted ${body.records.length} ${sobject} record(s)`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
