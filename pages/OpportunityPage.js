const { BasePage } = require('./BasePage');
const { expect } = require('@playwright/test');

class OpportunityPage extends BasePage {
  async openRecord(id) {
    this.id = id;
    await this.open(`/lightning/r/Opportunity/${id}/view`);
    // The record page is slow to render on a fresh org; the Details tab means the page is ready.
    await this.page.getByRole('tab', { name: 'Details' }).waitFor({ timeout: 60_000 });
  }

  // Lightning shows Edit as a button on wide pages, or inside a "Show more actions" menu otherwise.
  // If neither route works, fall back to the record's edit URL.
  async clickEdit() {
    const direct = this.button('Edit');
    const menu = this.page.getByRole('button', { name: /show more actions/i });
    const stage = this.page.getByRole('combobox', { name: 'Stage' });
    await expect(direct.or(menu).first()).toBeVisible({ timeout: 30_000 });

    if (await direct.isVisible()) {
      await direct.click();
    } else {
      await menu.first().click();
      try {
        await this.page.getByRole('menuitem', { name: 'Edit', exact: true }).click({ timeout: 8_000 });
      } catch (_) {
        await this.page.keyboard.press('Escape');
        await this.open(`/lightning/r/Opportunity/${this.id}/edit`);
      }
    }
    await stage.waitFor({ timeout: 30_000 });
  }

  // Stage is a Lightning combobox, not a native <select>.
  // Lightning closes the list if the window loses focus, so retry: reopen only when the option is not visible.
  async setStage(stage) {
    const combo = this.page.getByRole('combobox', { name: 'Stage' });
    const option = this.page.getByRole('option', { name: stage, exact: true });
    await expect(async () => {
      if (!(await option.isVisible())) await combo.click();
      await option.click({ timeout: 3_000 });
    }).toPass({ timeout: 30_000 });
  }

  async fillAmount(value) {
    await this.page.getByLabel('Amount').fill(String(value));
  }

  async fillDescription(text) {
    await this.page.getByLabel('Description').fill(text);
  }

  async save() {
    await this.button('Save').click();
  }

  async expectEditorClosed() {
    await expect(this.button('Save')).toBeHidden();
  }
}

module.exports = { OpportunityPage };