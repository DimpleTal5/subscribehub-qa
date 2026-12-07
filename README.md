# SubscribeHub QA: Playwright + API test framework for Salesforce

UI, API and end-to-end automation for a Salesforce Sales Cloud org (Accounts, Opportunities, validation rules),
built with **Playwright (JavaScript)**, **Postman/Newman**, and **Playwright MCP** for AI-assisted authoring.

> Scope, stated honestly: the Salesforce side is intentionally small (standard Sales Cloud objects, 2 custom fields,
> 3 validation rules, deployed declaratively). The focus of this repo is the automation framework.

## What is tested

| Layer | What | Where |
|---|---|---|
| UI | Create an Account in Lightning; Opportunity validation errors; Closed Won happy path | `tests/ui` |
| API | CRUD, upsert by external ID, duplicates, validation rules (400), bad token (401), 404 | `tests/api`, `postman/` |
| E2E | UI closes a deal, then the API (billing-style) verifies the backend and rejects a bad discount | `tests/e2e` |

## Architecture

```
config/environments.js    DEV / QA definitions (switch with ENV=qa)
utils/sfAuth.js           token + URL from the Salesforce CLI (no passwords in code)
utils/salesforceApi.js    REST client: create, get, update, upsert, query, delete
utils/testData.js         unique names (QA_AUTO_ prefix), codes, dates
fixtures/index.js         session, sf (API client), cleanup (auto-delete), baseURL
pages/                    Page Object Model (BasePage -> AccountPage, OpportunityPage)
tests/setup/              logs the browser in once and saves the session
tests/ui|api|e2e/         the tests, tagged @smoke @regression @e2e
postman/                  collection + environment (Newman)
force-app/                Salesforce metadata (fields, validation rules, permission set)
.github/workflows/        CI with HTML report artifact
```

Key design choices: tests are independent and create unique data through the API, then clean it up;
login happens once (saved storage state); the UI is verified against the backend through the API.

## Setup (once)

```bash
npm install
npx playwright install chromium
copy .env.example .env          # Windows  (Mac/Linux: cp .env.example .env)
sf org login web --alias dev
```

Deploy the Salesforce setup to your org (see `docs/SALESFORCE_SETUP.md`):

```bash
npm run sf:deploy
npm run sf:permset
```

## Run

```bash
npm test                    # everything
npm run test:smoke          # @smoke only
npm run test:regression     # @regression
npm run test:api            # API tests only (no browser)
npm run test:headed         # watch the UI tests
npm run test:qa             # same tests against the QA org (ENV=qa)
npm run report              # open the HTML report
npm run clean:data          # delete leftover QA_AUTO records
npm run postman             # Newman run (fill postman/dev.postman_environment.json first)
```

## AI / MCP

See `docs/MCP_AND_AI.md`. Interview prep: `docs/INTERVIEW_NOTES.md`.
