const { test, expect } = require('../../fixtures');
const { OpportunityPage } = require('../../pages/OpportunityPage');
const { uniqueName, uniqueCode, futureDate } = require('../../utils/testData');

test.describe('Deal lifecycle: UI + API together @e2e', () => {
  test('sales rep closes the deal in the UI; the billing-style API sees the same truth @regression', async ({ page, sf, cleanup }) => {
    // 1) Seed (API): customer with an external id + open deal
    const customerCode = uniqueCode();
    const accountId = await sf.createOrFail('Account', { Name: uniqueName('QA_AUTO_E2E_ACC'), Customer_Code__c: customerCode });
    cleanup.track('Account', accountId);
    const oppId = await sf.createOrFail('Opportunity', {
      Name: uniqueName('QA_AUTO_E2E_OPP'),
      StageName: 'Prospecting',
      CloseDate: futureDate(30),
      AccountId: accountId,
      Discount_Percent__c: 10,
    });
    cleanup.track('Opportunity', oppId);

    // 2) Act (UI): the rep marks the deal Closed Won with an amount
    const opp = new OpportunityPage(page);
    await opp.openRecord(oppId);
    await opp.clickEdit();
    await opp.setStage('Closed Won');
    await opp.fillAmount(12000);
    await opp.save();
    await opp.expectEditorClosed();

    // 3) Verify (API, as the billing system would read it): query by customer code
    await expect
      .poll(async () => {
        const q = await (
          await sf.query(`SELECT StageName, Amount FROM Opportunity WHERE Account.Customer_Code__c = '${customerCode}'`)
        ).json();
        return q.records[0] && q.records[0].StageName;
      })
      .toBe('Closed Won');

    // 4) Negative (API): an integration cannot push an out-of-policy discount afterwards
    const bad = await sf.updateRecord('Opportunity', oppId, { Discount_Percent__c: 90 });
    expect(bad.status()).toBe(400);
  });
});
