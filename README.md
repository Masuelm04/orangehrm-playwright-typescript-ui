# OrangeHRM UI Test Automation

[Leer en español](README.es.md)

[![OrangeHRM UI Tests](https://github.com/Masuelm04/orangehrm-playwright-typescript-ui/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/Masuelm04/orangehrm-playwright-typescript-ui/actions/workflows/playwright.yml)

End-to-end UI tests for OrangeHRM using **Playwright and TypeScript**. The suite covers five HR modules and runs against a self-hosted OrangeHRM instance. It checks what a user can observe, including whether an employee update survives a reload, whether an approved leave request appears in the employee’s account, and whether a duplicate job title is rejected.

**13 tests across 5 modules · 10 tests run in Chromium on GitHub Actions**

## Test coverage

| Module | Spec | Scenarios |
| --- | --- | --- |
| Personnel Information Management | [pim.spec.ts](tests/pim.spec.ts) | Create an employee and verify their personal details. Validate required names. Find an employee by ID. Update a last name and verify persistence. |
| Leave | [leave.spec.ts](tests/leave.spec.ts) | Verify access for employee and administrator. Submit a one-day request, approve it as administrator, and verify the employee sees it as scheduled. Reject a request that exceeds the available balance. |
| Buzz | [buzz.spec.ts](tests/buzz.spec.ts) | Publish a post and verify it before and after reload. Delete a post created for the test and verify it disappears from the feed. |
| Recruitment | [recruitment.spec.ts](tests/recruitment.spec.ts) | Reject an invalid candidate email. Save a candidate with an attached résumé. |
| Administration | [job-titles.spec.ts](tests/job-titles.spec.ts) | Create a job title. Submit the same title twice and verify the validation message on the title field. |

## Project structure

The framework follows the **Page Object Model**. Tests describe business scenarios with `test.step()`, so the same steps are visible in the Playwright HTML report.

| Directory | Responsibility |
| --- | --- |
| [`tests/`](tests/) | Scenarios, business assertions, and reporting steps |
| [`pages/`](pages/) | Page objects for actions such as signing in, publishing a post, or approving leave |
| [`locators/`](locators/) | Module-specific selectors, labels, and URL patterns |
| [`fixtures/`](fixtures/) | Shared Playwright fixtures that provide page objects to tests |
| [`configurations/`](configurations/) | Application URL, credentials, and configurable test dates |

## Run locally

Use **Node.js 24**, npm, and Docker with Docker Compose to match the CI environment. The application runs in Spanish because the suite uses Spanish UI labels.

### 1. Install the project

```bash
git clone https://github.com/Masuelm04/orangehrm-playwright-typescript-ui.git
cd orangehrm-playwright-typescript-ui
npm ci
npx playwright install chromium
```

### 2. Configure the environment

Copy [`.env.example`](.env.example) to `.env` in the repository root.

```powershell
# PowerShell
Copy-Item .env.example .env
```

```bash
# macOS or Linux
cp .env.example .env
```

Set the following values in `.env`. Keep credentials local.

| Variable | Value |
| --- | --- |
| `ORANGEHRM_BASE_URL` | `http://localhost:8080` for the included Compose environment |
| `ORANGEHRM_DB_PASSWORD` | Password for the local `orangehrm` database user |
| `ORANGEHRM_USERNAME` and `ORANGEHRM_PASSWORD` | Administrator credentials chosen during OrangeHRM installation |
| `ORANGEHRM_EMPLOYEE_USERNAME` and `ORANGEHRM_EMPLOYEE_PASSWORD` | Credentials for the employee used by the Leave tests |
| `ORANGEHRM_LEAVE_DATE` | Available future working day for the one-day request, in `YYYY-MM-DD` format |
| `ORANGEHRM_LEAVE_EXCESS_FROM` and `ORANGEHRM_LEAVE_EXCESS_TO` | Date range containing more working days than the employee’s remaining balance, in `YYYY-MM-DD` format |

The employee credentials and leave dates are needed only when running the Leave spec.

### 3. Start OrangeHRM

```bash
docker compose up -d --wait
```

The included [Compose configuration](compose.yml) starts **OrangeHRM 5.9.1** and **MariaDB 10.11**. On a fresh installation, open `http://localhost:8080` and complete the OrangeHRM installer.

- Choose the existing database. Use `db` as the database host, `3306` as the port, and `orangehrm` as both the database name and database username.
- Enter the database password from `.env`.
- Select Spanish and create the administrator account using the credentials configured in `.env`.

### 4. Run the tests

Run the same ten scenarios selected by CI:

```bash
npx playwright test tests/pim.spec.ts tests/buzz.spec.ts tests/recruitment.spec.ts tests/job-titles.spec.ts --project=chromium --workers=1
```

Run a single scenario with the browser visible:

```bash
npx playwright test tests/buzz.spec.ts --project=chromium --headed -g "BUZZ-02"
```

## Run the Leave scenarios

Leave uses two browser contexts so the employee and administrator can act in separate sessions during the same test. On a fresh local instance, prepare the following data before running the spec:

1. Create the employee **Elena QA** and an enabled **ESS** (Employee Self-Service) account linked to that employee. Set the account credentials in `.env`.
2. Create the leave type **QA Personal Leave** and grant Elena **5 days** for the leave period containing the test dates.
3. Set `ORANGEHRM_LEAVE_DATE` to an unused future working day. For the insufficient-balance test, choose a separate range in the same leave period that exceeds the remaining balance. Account for weekends and holidays when counting days.

The approval scenario creates a real leave request. Before repeating it against the same database, choose another unused working day and verify that Elena still has enough balance, or restore the original test data.

```bash
# Leave module
npx playwright test tests/leave.spec.ts --project=chromium

# All 13 tests after preparing the Leave data
npx playwright test --project=chromium
```

## Continuous integration

The [OrangeHRM UI Tests workflow](.github/workflows/playwright.yml) runs on pushes to `main`, pull requests targeting `main`, and manual dispatch.

Each run provisions OrangeHRM and MariaDB, generates credentials for that run, installs OrangeHRM in Spanish, and executes the PIM, Buzz, Recruitment, and Administration specs in Chromium with one worker. These ten tests can run against a fresh installation. The three Leave scenarios require the employee, entitlement, and dates described above.

The workflow uploads the HTML report as **`playwright-report-chromium`** and retains it for **7 days**. To inspect a CI result, open the workflow run under **Actions** and download the report from **Artifacts**.

## Reports and debugging

After a local run, open the HTML report:

```bash
npx playwright show-report
```

The [Playwright configuration](playwright.config.ts) retains traces on failure. Open the failed test in the HTML report to inspect its steps, browser snapshots, and network activity. This is particularly useful in flows such as Buzz, where a failure can occur while creating the post, locating it in the feed, or verifying its deletion.

## Author

**Masuel Matos** · [QA Portfolio](https://masuelmatos.com/) · [GitHub](https://github.com/Masuelm04)