const { test, expect } = require('../../fixtures');
const { uniqueName, futureDate } = require('../../utils/testData');

// Note: Percent fields are written as whole numbers over the API (45 = 45%),
// while the validation formula compares against 0.4 (= 40%).
test.describe('Opportunity business rules via API @api', () => {
  let accountId;

  test.beforeEach(async ({ sf, cleanup }) => {
    accountId = await sf.createOrFail('Account', { Name: uniqueName('QA_AUTO_OPPACC') });
    cleanup.track('Account', accountId);
  });

  const opp = (extra = {}) => ({
    Name: uniqueName('QA_AUTO_OPP'),
    StageName: 'Prospecting',
    CloseDate: futureDate(30),
    AccountId: accountId,
    ...extra,
  });

  test('valid opportunity is created with 201 @smoke', async ({ sf, cleanup }) => {
    const res = await sf.createRecord('Opportunity', opp({ Discount_Percent__c: 20 }));
    expect(res.status()).toBe(201);
    cleanup.track('Opportunity', (await res.json()).id);
  });

  test('discount above 40% is blocked with 400 @regression', async ({ sf }) => {
    const res = await sf.createRecord('Opportunity', opp({ Discount_Percent__c: 45 }));
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body[0].errorCode).toBe('FIELD_CUSTOM_VALIDATION_EXCEPTION');
    expect(body[0].message).toContain('Discount cannot exceed 40%');
  });

  test('Closed Won without Amount is blocked with 400 @regression', async ({ sf }) => {
    const res = await sf.createRecord('Opportunity', opp({ StageName: 'Closed Won' }));
    expect(res.status()).toBe(400);
    expect((await res.json())[0].message).toContain('Amount is required');
  });

  test('Closed Lost without a reason is blocked with 400 @regression', async ({ sf }) => {
    const res = await sf.createRecord('Opportunity', opp({ StageName: 'Closed Lost' }));
    expect(res.status()).toBe(400);
    expect((await res.json())[0].message).toContain('loss reason');
  });

  test('Closed Won with Amount succeeds and is stored @regression', async ({ sf, cleanup }) => {
    const res = await sf.createRecord('Opportunity', opp({ StageName: 'Closed Won', Amount: 5000 }));
    expect(res.status()).toBe(201);
    const id = (await res.json()).id;
    cleanup.track('Opportunity', id);
    const stored = await (await sf.getRecord('Opportunity', id, ['StageName', 'Amount'])).json();
    expect(stored.StageName).toBe('Closed Won');
    expect(stored.Amount).toBe(5000);
  });

  test('update to an out-of-policy discount is blocked with 400 @regression', async ({ sf, cleanup }) => {
    const id = await sf.createOrFail('Opportunity', opp({ Discount_Percent__c: 10 }));
    cleanup.track('Opportunity', id);
    const res = await sf.updateRecord('Opportunity', id, { Discount_Percent__c: 90 });
    expect(res.status()).toBe(400);
  });
});
