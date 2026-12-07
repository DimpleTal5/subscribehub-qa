const { test, expect } = require('../../fixtures');
const { AccountPage } = require('../../pages/AccountPage');
const { uniqueName } = require('../../utils/testData');

test.describe('Account UI @ui', () => {
  test('create an account in Lightning and confirm it exists in the backend @smoke @e2e', async ({ page, sf, cleanup }) => {
    const name = uniqueName('QA_AUTO_UI_ACC');
    const accounts = new AccountPage(page);

    await accounts.openNewForm();
    await accounts.fillName(name);
    await accounts.save();

    const id = await accounts.getCreatedId();
    cleanup.track('Account', id);

    // "UI says success" is not enough: ask the API what is really stored.
    const body = await (await sf.query(`SELECT Name FROM Account WHERE Id = '${id}'`)).json();
    expect(body.totalSize).toBe(1);
    expect(body.records[0].Name).toBe(name);
  });
});
