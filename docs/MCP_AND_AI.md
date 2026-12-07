# Using AI (Playwright MCP) honestly and effectively

## What Playwright MCP is
An MCP server that lets an AI assistant control a real browser through Playwright. It reads the page's accessibility
tree (roles and labels), not screenshots, so it can explore a Salesforce page and propose locators and steps.

## Setup
1. Run the suite once (`npm run test:ui`) so `.auth/dev.json` (a logged-in session) exists.
2. VS Code: this repo already contains `.vscode/mcp.json`. Open the Chat panel, switch to Agent mode, and start the
   "playwright" server from the tools list. It opens the browser already logged in.
3. Claude Code alternative:
   `claude mcp add playwright -- npx @playwright/mcp@latest --storage-state .auth/dev.json`

## Prompts to demonstrate
1. "Open the Opportunities list in Salesforce Lightning, open any QA_AUTO opportunity, and list the buttons and fields
   with their accessible names."
2. "Using pages/OpportunityPage.js as the style guide, write a Playwright test that creates a new Opportunity through the
   New form, including choosing the Account in the lookup. Use getByRole/getByLabel only."
3. "Run the test, and if it fails, explain why and fix the locator."

## The rules that keep you credible
- AI drafts, you review. Read every locator and every assertion before committing.
- Fix flaky selectors with `getByRole` / `getByLabel`; avoid XPath and generated IDs.
- Say exactly what AI did: "I used Playwright MCP to explore the page and draft the first version; I refactored it into the
  page object and added the API verification."

## Also worth knowing
- `npx playwright codegen <url>` records actions, handy for quick locator discovery.
- Newer Playwright versions ship planner/generator/healer agents (`npx playwright init-agents`). Check the current docs
  before mentioning them, and only claim what you actually ran.
