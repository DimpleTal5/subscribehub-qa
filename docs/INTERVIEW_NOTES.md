# Interview notes (say these in your own words)

## 30-second project summary
"I built a Playwright framework in JavaScript for a Salesforce Sales Cloud org. It has UI, API and end-to-end tests, runs
against DEV and QA by configuration, creates its own test data through the REST API, and verifies the UI against the backend.
I also have a Postman collection for the integration contract, and I used Playwright MCP to draft and explore tests."

## Framework walkthrough (follow the repo top to bottom)
1. `playwright.config.js`: three projects (setup, ui, api); retries and workers differ locally and in CI; trace and screenshot on failure.
2. `config/environments.js`: DEV and QA, switched with ENV.
3. `utils/sfAuth.js`: token from the Salesforce CLI, so no secrets in code.
4. `fixtures/index.js`: `sf` API client and `cleanup` registry; tests ask for what they need.
5. `pages/`: Page Object Model; the Opportunity Stage field is a Lightning combobox, so the page object clicks and picks the option.
6. Tests are tagged `@smoke`, `@regression`, `@e2e` and run with `--grep`.

## Likely questions
- **Dynamic Lightning DOM?** I avoid auto-generated IDs. I use `getByRole` and `getByLabel`, which match what users see, and Playwright auto-waits. Playwright pierces open shadow DOM by default.
- **Test data without production data?** Create it through the API with a `QA_AUTO_` prefix and unique values, delete it in fixture teardown, and have a cleanup script for leftovers.
- **Multiple environments?** One org per environment (Developer Edition has no sandboxes), same metadata deployed with the CLI, selected with `ENV=qa`.
- **UI says success but the record is missing?** Check the network call and response, then query the record through the API, then look at async processing, triggers and logs. My e2e test does the API check after every UI save.
- **How do you test the integration?** Postman plays the external system with the same REST calls: authenticate, query, create, upsert by external ID, plus negatives (400 from a validation rule, 401 for a bad token, duplicate external ID).
- **Playwright vs Selenium?** Playwright has auto-waiting, built-in parallelism and browsers, trace viewer, and one install. Selenium has a bigger language and ecosystem and long history in legacy suites. For a new Salesforce JavaScript framework I'd pick Playwright, but it depends on the team's skills.
- **Which is the best tool?** There isn't one. It depends on the team, language, budget and the app. I'd justify the choice, not defend a brand.
- **Challenges?** Dynamic components, session and verification-code problems (solved with CLI-token login), shared data (solved with unique data), and flaky waits (solved with web-first assertions).
- **Where did AI help?** Exploring pages and drafting; I reviewed and refactored everything.

## Be honest about
- The Salesforce app is small on purpose; the framework is the showpiece.
- Selenium: say you haven't used it deeply (if true).
- Say what you would add next: more objects, permission-based tests, a scheduled CI run, JMeter load test.
