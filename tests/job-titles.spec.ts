import { randomUUID } from 'node:crypto';
import { environment } from '../configurations/environment';
import { expect, test } from '../fixtures/test';
import { jobTitlesLocators } from '../locators/job-titles.locators';

test.describe('Admin — Job titles', () => {
  test.beforeEach(async ({ page, loginPage }) => {
    const { username, password } = environment;

    if (!username || !password) {
      throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD in .env.');
    }

    await loginPage.goto();
    await loginPage.signIn(username, password);

    await expect(
      page.getByRole('link', {
        name: jobTitlesLocators.adminMenu,
        exact: true,
      }),
    ).toBeVisible();
  });

  test('ADMIN-01 creates a job title', async ({ page, jobTitlesPage }) => {
    const title = `QA Analyst ${randomUUID()}`;

    await test.step('Open the form and save a unique job title', async () => {
      await jobTitlesPage.openAddForm();
      await jobTitlesPage.saveTitle(title);
    });

    await test.step('Verify the success notification and the job title list', async () => {
      await expect(jobTitlesPage.successToast).toBeVisible();
      await expect(page).toHaveURL(jobTitlesLocators.listPath);
    });
  });

  test('ADMIN-02 rejects a duplicate job title', async ({ page, jobTitlesPage }) => {
    const title = `QA Engineer ${randomUUID()}`;

    await test.step('Create the original job title', async () => {
      await jobTitlesPage.openAddForm();
      await jobTitlesPage.saveTitle(title);
      await expect(page).toHaveURL(jobTitlesLocators.listPath);
    });

    await test.step('Submit the same job title again', async () => {
      await jobTitlesPage.openAddForm();
      await jobTitlesPage.saveTitle(title);
    });

    await test.step('Verify the duplicate validation on the title field', async () => {
      await expect(jobTitlesPage.titleError).toBeVisible();
      await expect(jobTitlesPage.titleError).toHaveText(/^(ya existe|already exists|duplicad[oa])$/i);
      await expect(jobTitlesPage.titleInput).toHaveValue(title);
      await expect(page).toHaveURL(jobTitlesLocators.addPath);
    });
  });
});
