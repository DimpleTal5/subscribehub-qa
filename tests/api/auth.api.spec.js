const { test, expect } = require('../../fixtures');
const { SalesforceApi } = require('../../utils/salesforceApi');

test.describe('API security @api @regression', () => {
  test('invalid token is rejected with 401', async ({ session }) => {
    const bad = await SalesforceApi.create(session, { token: 'invalid_token' });
    const res = await bad.query('SELECT Id FROM Account LIMIT 1');
    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body[0].errorCode).toBe('INVALID_SESSION_ID');
    await bad.dispose();
  });

  test('request without Authorization header is rejected with 401', async ({ session }) => {
    const anon = await SalesforceApi.create(session, { withAuth: false });
    const res = await anon.query('SELECT Id FROM Account LIMIT 1');
    expect(res.status()).toBe(401);
    await anon.dispose();
  });

  test('unknown record id returns 404', async ({ sf }) => {
    const res = await sf.getRecord('Account', '001000000000000AAA');
    expect(res.status()).toBe(404);
  });
});
