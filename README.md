# OrangeHRM Playwright QA Automation Assessment

A TypeScript + Playwright Test project demonstrating authentication, employee lifecycle automation, Page Object Model, environment configuration, tagged execution, failure evidence, HTML reporting, and GitHub Actions.

## Application under test

- Public demo: <https://opensource-demo.orangehrmlive.com>
- Login page: <https://opensource-demo.orangehrmlive.com/web/index.php/auth/login>
- The public login page currently displays the demo credentials `Admin` / `admin123` in the public page content (checked 21 October 2026).
- This is a shared demo, not a stable test environment. Data can be changed/reset by others, the UI can change, and availability/rate limits are outside this project's control. Do not enter real employee or confidential data.
- Public demo commonly exposes the Admin role only. The restricted-role test is skipped unless a restricted test account is configured. The default role test validates Admin navigation visibility; it does not claim to prove server-side authorization.

## Prerequisites

- Node.js 20+ (Node.js 22 recommended)
- npm
- Git
- Internet access to the OrangeHRM demo and to install Playwright browsers

## Setup

```bash
git clone <your-repository-url>
cd orangehrm-playwright-assessment
npm install
npx playwright install chromium
```

Create a local `.env` file from the example:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit `.env` if required. Never commit `.env`; it is ignored by Git.

```dotenv
BASE_URL=https://opensource-demo.orangehrmlive.com
ADMIN_USERNAME=Admin
ADMIN_PASSWORD=admin123
RESTRICTED_USERNAME=
RESTRICTED_PASSWORD=
```

## Run tests

```bash
# TypeScript check
npm run typecheck

# All tests
npm test

# Smoke tests
npm run test:smoke

# Regression suite
npm run test:regression

# Employee lifecycle
npm run test:employee

# Access/role tests
npm run test:access

# Run with a visible browser
npm run test:headed

# Open the HTML report after a run
npm run report
```

Override the target without editing source files:

macOS/Linux:
```bash
BASE_URL=https://your-qa-host.example npm test
```

PowerShell:
```powershell
$env:BASE_URL = "https://your-qa-host.example"
npm test
```

## Coverage

| Area | Coverage |
|---|---|
| Authentication | Valid login/logout and invalid credentials |
| Employee creation | Creates a unique employee using timestamp-based data |
| Search | Searches for the newly created employee |
| Update | Changes the first name and checks the changed value |
| Deletion | Confirms deletion and checks that the employee is absent |
| Role/access | Checks Admin navigation; optional restricted-account test |
| Observability | HTML report, JUnit XML, failure screenshot, retained video and trace |

The employee lifecycle is kept in one test so that the same unique record is created, updated, and deleted in sequence. This reduces orphaned test data in a shared demo. If a test fails before cleanup, manually remove the generated `Auto...` employee from the demo if appropriate.

## Design decisions

1. **POM:** Page classes own selectors and UI actions; test files own scenario flow and assertions.
2. **Fixtures:** Common page objects are injected through Playwright fixtures.
3. **Environment configuration:** URL and credentials are sourced from environment variables; public demo defaults are provided for convenience.
4. **Unique test data:** Employee names include a timestamp suffix to reduce collisions in a shared instance.
5. **Reporting:** Playwright HTML and JUnit reporters are configured. Reports are generated per run, not committed as stale artifacts.
6. **Failure evidence:** `screenshot: only-on-failure`, `video: retain-on-failure`, and `trace: retain-on-failure` are enabled.
7. **Tags:** `@smoke`, `@regression`, `@employee`, `@access`, and `@auth` support targeted runs.
8. **CI:** GitHub Actions installs dependencies/browser, type-checks the project, runs tests, and uploads artifacts even if tests fail.
9. **Role-based validation:** Role restrictions differ by configuration. Provide a real restricted account and adapt the expected permissions in `tests/access/role-validation.spec.ts`; do not infer authorization security from a hidden menu alone.

## Artifacts

After execution:
- `playwright-report/` — self-contained HTML report
- `test-results/` — JUnit XML, screenshots/videos/traces for failures

To view a report:
```bash
npx playwright show-report playwright-report
```

GitHub Actions uploads both folders as a workflow artifact. The artifact is downloadable from the completed workflow run.

## GitHub submission

1. Create an empty GitHub repository.
2. Add this project, excluding `.env`, `node_modules`, and generated reports.
3. Commit and push to `main`.
4. Inspect the Actions workflow and download the report artifact after the run.
5. Add a short assessment note with actual pass/fail/skip results from your run.

## Validation status and known limitations

This deliverable is source-generated. The public OrangeHRM login page and displayed demo credentials were checked on 21 October 2026. The project has **not been executed end-to-end in this generation environment**, so no test-pass claim is made. UI selectors may need adjustment if the public demo changes. Run `npm install`, `npm run typecheck`, and `npm test` locally; fix any environment-specific selector or permission differences before submitting.

The shared public demo is not suitable for destructive tests against real data. This suite creates and deletes only its uniquely named test employee, but concurrent demo users and demo resets can still affect results. For dependable CI, use a dedicated OrangeHRM instance with test-only data and role-specific accounts.
