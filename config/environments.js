// One place that defines every environment the tests can run against.
// Switch with:  ENV=qa npx playwright test   (or npm run test:qa)
const name = (process.env.ENV || 'dev').toLowerCase();

const environments = {
  dev: { alias: process.env.SF_ALIAS_DEV || 'dev' },
  qa: { alias: process.env.SF_ALIAS_QA || 'qa' },
};

function getEnv() {
  const env = environments[name];
  if (!env) {
    throw new Error(`Unknown ENV "${name}". Valid values: ${Object.keys(environments).join(', ')}`);
  }
  return { name, ...env, apiVersion: process.env.SF_API_VERSION || 'v62.0' };
}

module.exports = { getEnv };
