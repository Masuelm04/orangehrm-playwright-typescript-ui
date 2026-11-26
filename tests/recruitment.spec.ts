import { environment } from '../configurations/environment';
import { expect, test } from '../fixtures/test';
import { randomBytes } from 'node:crypto';
import { recruitmentLocators } from '../locators/recruitment.locators';

test.describe('Recruitment — Candidates', () => {
  test.beforeEach(async ({ loginPage }) => {
    const { username, password } = environment;

    if (!username || !password) {
      throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD in .env.');
    }

    await loginPage.goto();
    await loginPage.signIn(username, password);
  });

  test('REC-01 rejects an invalid candidate email', async ({ page, recruitmentPage }) => {
    await test.step('Open the candidate form and enter an invalid email', async () => {
      await recruitmentPage.openAddCandidate();
      await recruitmentPage.fillCandidate('Elena', 'Matos', 'elena.example.com');
    });

    const formUrl = page.url();

    await test.step('Save and verify the email field shows a validation error', async () => {
      await recruitmentPage.save();

      await expect(recruitmentPage.emailError).toBeVisible();
      await expect(recruitmentPage.emailError).toHaveText('El formato esperado es: admin@example.com');
      await expect(page).toHaveURL(formUrl);
    });
  });

  test('REC-02 saves a candidate with an attached resume', async ({ page, recruitmentPage }) => {
    const candidateId = randomBytes(6).toString('hex');
    const email = `elena.${candidateId}@example.com`;
    const fileName = `cv-${candidateId}.txt`;

    await test.step('Enter candidate details and attach a resume', async () => {
        await recruitmentPage.openAddCandidate();
        await recruitmentPage.fillCandidate('Elena', 'Matos', email);
        await recruitmentPage.attachResume(
        fileName, 'Elena Matos\nQA Automation Engineer\nSkills: Playwright and TypeScript');
    });

    await test.step('Save the candidate and open the profile', async () => {
        await recruitmentPage.save();
        await expect(page).toHaveURL(recruitmentLocators.candidateProfilePath);
    });

    await test.step('Verify the saved email and resume after reload', async () => {
        await page.reload();
        await expect(recruitmentPage.emailInput).toHaveValue(email);
        await expect(recruitmentPage.attachedResume(fileName)).toBeVisible();
    });
  });
});
