const { BasePage } = require('./BasePage');

class AccountPage extends BasePage {
  async openNewForm() {
    await this.open('/lightning/o/Account/new');
    await this.page.getByRole('heading', { name: 'New Account' }).waitFor();
  }

  async fillName(name) {
    await this.page.getByLabel('Account Name').fill(name);
  }

  async save() {
    await this.button('Save').click();
  }

  // After saving, Lightning navigates to /lightning/r/Account/<18-char id>/view
  async getCreatedId() {
    await this.page.waitForURL(/\/lightning\/r\/Account\/001\w{12,15}\/view/);
    return this.page.url().match(/Account\/(001\w{12,15})\/view/)[1];
  }
}

module.exports = { AccountPage };
