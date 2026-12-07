const { test, expect } = require('../../fixtures');
const { OpportunityPage } = require('../../pages/OpportunityPage');
const { uniqueName, futureDate } = require('../../utils/testData');

test.describe('Opportunity validation rules in the UI @ui', () => {
  let oppId;

  // Data is seeded through the API (fast, reliable) so the UI test only covers what it is about.
  test.beforeEach(async ({ sf, cleanup }) => {
    const accountId = await sf.createOrFail('Account', { Name: uniqueName('QA_AUTO_VAL_ACC') });
    cleanup.track('Account', accountId);
    oppId = await sf.createOrFail('Opportunity', {
      Name: uniqueName('QA_AUTO_VAL_OPP'),
      StageName: 'Prospecting',
      CloseDate: futureDate(30),
      AccountId: accountId,
    });
    cleanup.track('Opportunity', oppId);
  });

  test('Closed Won without Amount shows the validation error @regression', async ({ page, sf }) => {
    const opp = new OpportunityPage(page);
    await opp.openRecord(oppId);
    await opp.clickEdit();
    await opp.setStage('Closed Won');
    await opp.save();

    await expect(opp.errorText('Amount is required to close a deal as Won.')).toBeVisible();

    const stored = await (await sf.getRecord('Opportunity', oppId, ['StageName'])).json();
    expect(stored.StageName).toBe('Prospecting'); // nothing was saved
  });

  test('Closed Lost without a reason shows the validation error @regression', async ({ page }) => {
    const opp = new OpportunityPage(page);
    await opp.openRecord(oppId);
    await opp.clickEdit();
    await opp.setStage('Closed Lost');
    await opp.save();

    await expect(opp.errorText('Enter the loss reason in Description.')).toBeVisible();
  });

  test('Closed Won with Amount saves successfully @smoke @regression', async ({ page, sf }) => {
    const opp = new OpportunityPage(page);
    await opp.openRecord(oppId);
    await opp.clickEdit();
    await opp.setStage('Closed Won');
    await opp.fillAmount(7500);
    await opp.save();
    await opp.expectEditorClosed();

    await expect
      .poll(async () => (await (await sf.getRecord('Opportunity', oppId, ['StageName'])).json()).StageName)
      .toBe('Closed Won');
  });
});
