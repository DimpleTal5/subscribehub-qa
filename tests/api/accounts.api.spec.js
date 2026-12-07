const { test, expect } = require('../../fixtures');
const { uniqueName, uniqueCode } = require('../../utils/testData');

test.describe('Account REST API (billing-system contract) @api', () => {
  test('create account returns 201 and the record is queryable @smoke', async ({ sf, cleanup }) => {
    const name = uniqueName('QA_AUTO_ACC');
    const res = await sf.createRecord('Account', { Name: name });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);
    cleanup.track('Account', body.id);

    const q = await (await sf.query(`SELECT Name FROM Account WHERE Id = '${body.id}'`)).json();
    expect(q.totalSize).toBe(1);
    expect(q.records[0].Name).toBe(name);
  });

  test('upsert by Customer Code: first call creates (201), second updates (200) @regression', async ({ sf, cleanup }) => {
    const code = uniqueCode();
    const first = await sf.upsertByExternalId('Account', 'Customer_Code__c', code, { Name: uniqueName('QA_AUTO_UPS') });
    expect(first.status()).toBe(201);
    const firstBody = await first.json();
    expect(firstBody.created).toBe(true);
    cleanup.track('Account', firstBody.id);

    const second = await sf.upsertByExternalId('Account', 'Customer_Code__c', code, { Industry: 'Technology' });
    // API v46+ answers an upsert-update with 200 and created:false (older versions returned 204)
    expect(second.status()).toBe(200);
    const secondBody = await second.json();
    expect(secondBody.created).toBe(false);
    expect(secondBody.id).toBe(firstBody.id);

    const q = await (await sf.query(`SELECT Industry FROM Account WHERE Customer_Code__c = '${code}'`)).json();
    expect(q.totalSize).toBe(1); // no duplicate was created
    expect(q.records[0].Industry).toBe('Technology');
  });

  test('duplicate Customer Code is rejected with 400 DUPLICATE_VALUE @regression', async ({ sf, cleanup }) => {
    const code = uniqueCode();
    const id = await sf.createOrFail('Account', { Name: uniqueName('QA_AUTO_DUP'), Customer_Code__c: code });
    cleanup.track('Account', id);

    const dup = await sf.createRecord('Account', { Name: uniqueName('QA_AUTO_DUP2'), Customer_Code__c: code });
    expect(dup.status()).toBe(400);
    const body = await dup.json();
    expect(body[0].errorCode).toBe('DUPLICATE_VALUE');
  });

  test('missing required field returns 400 REQUIRED_FIELD_MISSING @regression', async ({ sf }) => {
    const res = await sf.createRecord('Account', { Industry: 'Technology' });
    expect(res.status()).toBe(400);
    expect((await res.json())[0].errorCode).toBe('REQUIRED_FIELD_MISSING');
  });
});