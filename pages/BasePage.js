class BasePage {
  constructor(page) {
    this.page = page;
  }

  async open(path) {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  button(name) {
    return this.page.getByRole('button', { name, exact: true });
  }

  // Lightning shows validation errors in the form and in a summary; any one match is enough.
  errorText(message) {
    return this.page.getByText(message).first();
  }
}

module.exports = { BasePage };
