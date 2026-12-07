// Runs once before all tests: refreshes the Salesforce session so every worker starts with a valid token.
const { getSfSession } = require('./sfAuth');

module.exports = async () => {
  const s = getSfSession({ force: true });
  console.log(`Salesforce session ready: ${s.username} @ ${s.instanceUrl}`);
};
