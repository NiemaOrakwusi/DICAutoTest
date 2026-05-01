# Dynamgenix Playwright Automation Framework

Enterprise UI automation for https://dynamgenix.com built with **JavaScript**, **Playwright Test**, and the **Page Object Model (POM)**. The layout favors maintainability—separation between locators, reusable test data, parallel execution, layered reporting (Playwright HTML, Allure, and a concise Extent-style summary), and Gradle-friendly npm entry points for JVM-centric CI.

## Prerequisites

- Node.js 18+
- npm (ships with Node)
- JDK 17+ (only when using the Gradle wrapper)
- Network access to the environment under test

## Install

```bash
npm install
npx playwright install --with-deps chromium firefox webkit
```

`allure-playwright` and `allure-commandline` are included as dev dependencies for Allure result generation and static report builds.

## Project layout

```
├── gradlew / gradlew.bat      # Gradle wrapper scripts
├── build.gradle               # npm orchestration tasks
├── package.json               # Scripts and dependencies
├── playwright.config.js       # Projects, reporters, diagnostics
├── config/environments.js     # Environment-aware base URLs
├── pages/                     # Page objects (BasePage, Home, Contact, components)
├── fixtures/                  # Extended fixtures (page objects + run logger)
├── reporters/
│   └── extentReporter.js      # Extent-style HTML summary (custom reporter)
├── test-data/                 # JSON payloads and URL expectations
├── tests/
│   ├── smoke/
│   ├── regression/
│   ├── positive/
│   ├── negative/
│   └── mobile/
├── utils/
│   └── logger.js              # Lightweight per-run execution log (used by POM + specs)
├── reports/html               # Playwright HTML report (after a run)
├── reports/allure-html        # Static Allure report (after npm run allure:generate)
├── allure-results/            # Raw Allure result files (after a run)
├── custom-report/             # Extent-style index.html + worker logs
└── test-results/              # Traces, screenshots, video on failure
```

## Environment configuration

`config/environments.js` resolves URLs in this order:

1. `BASE_URL` (full override)
2. Preset for `APP_ENV` or `TEST_ENV`: `dev`, `stage`, `prod`

| Variable         | Purpose                             |
| ---------------- | ----------------------------------- |
| `BASE_URL`       | Forces scheme + host                |
| `BASE_URL_DEV`   | Overrides dev preset                |
| `BASE_URL_STAGE` | Overrides stage preset              |
| `BASE_URL_PROD`  | Overrides prod preset               |

Example:

```bash
APP_ENV=stage BASE_URL_STAGE=https://staging.example.com npm run test:smoke
```

## Running tests

| Command                  | Description                                          |
| ------------------------ | ---------------------------------------------------- |
| `npm test`               | Full suite (desktop projects + `mobile-ios`)         |
| `npm run test:smoke`     | `tests/smoke` on desktop browsers                    |
| `npm run test:regression`| `tests/regression` on desktop                        |
| `npm run test:mobile`    | `tests/mobile` (iPhone 12 project)                   |
| `npm run test:headed`    | Run with `PW_HEADED=true`                            |
| `npm run test:report`    | Open the last Playwright HTML report                 |

Diagnostics:

| Variable        | Behavior                                                |
| --------------- | ------------------------------------------------------- |
| `PW_HEADED=true`| Headed browsers                                         |
| `CI=true`       | JUnit XML at `reports/results/junit.xml` + retries      |
| `PW_WORKERS=n`  | Worker cap                                              |
| `RELAX_TLS=1`   | `ignoreHTTPSErrors` for lab environments                |
| `EXTENT_REPORT_DIR` | Override folder for `custom-report` output (default `custom-report`) |

Each run produces:

- **Playwright HTML** under `reports/html`
- **Allure** raw results under `allure-results`
- **Extent-style summary** at `custom-report/index.html` plus `custom-report/logs/worker-*.log`
- **Failure artifacts** under `test-results/` (screenshot, video, trace when configured)

## Allure

After a test run:

```bash
npm run allure:generate   # writes reports/allure-html from allure-results
npm run allure:open       # opens the generated static report
npm run allure:serve      # serves allure-results (live temp server)
```

`allure:generate` cleans `reports/allure-html` before writing. Re-run `npm test` (or a narrowed command) whenever you need fresh `allure-results`.

## Custom Extent-style report

`reporters/extentReporter.js` registers alongside the built-in reporters. It aggregates final status per test (after retries), durations, stdout/stderr, errors, and attachment links (screenshots, trace zips) with paths relative to `custom-report/index.html`. Open the file from disk so browser file links resolve to `test-results`.

## Lightweight logging

`utils/logger.js` writes timestamped lines to `custom-report/logs/worker-*.log` (cleared at the start of each run). The extended fixture injects a `logger` into every test and passes it into page objects for **navigation** (`BasePage.goto`), **form submission** (`ContactPage.submitInquiry` / `clickSubmit`), and ad-hoc **validation** lines where specs call `logger.validation(...)`. Use additional calls sparingly so logs stay readable.

## Gradle

| Gradle task              | Delegates to / intent |
| ------------------------ | --------------------- |
| `./gradlew npmInstall`   | `npm install`         |
| `./gradlew realTests`    | `npm run test:real`   |
| `./gradlew negativeTests`| `npm run test:negative` |
| `./gradlew fullRegression` | `npm run test:full-regression` |
| `./gradlew ciTestStage`  | `realTests` then `negativeTests` |
| `./gradlew ciBuildStage` | post-test `npm run ci:build` |
| `./gradlew ciDeployProduction` | build then `npm run ci:deploy:production` |
| `./gradlew playwrightTest` | `npm test`         |
| `./gradlew test`         | Alias of `playwrightTest` |

## Extending the framework

1. Add page objects under `pages/` and shared widgets under `pages/components/`.
2. Centralize stable data in `test-data/`.
3. Extend `fixtures/test-fixtures.js` for new contexts (auth, storage state, etc.).
4. Adjust `playwright.config.js` for tags, sharding, or device profiles.
5. In CI, set `CI=true`, archive `reports/html`, `reports/allure-html`, `allure-results`, `custom-report`, and `test-results` as needed.
