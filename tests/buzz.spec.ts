import { randomUUID } from 'node:crypto';
import { environment } from '../configurations/environment';
import { expect, test } from '../fixtures/test';

test.describe('Buzz — Employee feed', () => {
  test.beforeEach(async ({ loginPage }) => {
    const { username, password } = environment;

    if (!username || !password) {
      throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD in .env.');
    }

    await loginPage.goto();
    await loginPage.signIn(username, password);
  });

  test('BUZZ-01 publishes a post that persists after reload', async ({ page, buzzPage }) => {
    const message = `BUZZ-01 | QA Automation update | ${randomUUID()}`;

    await test.step('Open Buzz and publish a new post', async () => {
      await buzzPage.open();
      await expect(buzzPage.postInput).toBeVisible();
      await buzzPage.publish(message);
      await expect(buzzPage.successToast).toBeVisible();
    });

    await test.step('Reload Buzz and verify the saved post', async () => {
      await page.reload();
      await expect(buzzPage.post(message)).toBeVisible();
    });
  });

//   test('BUZZ-02 deletes a published post from the feed', async ({ buzzPage }) => {
//     const message = `BUZZ-02 | Post to delete | ${randomUUID()}`;
//     const post = buzzPage.post(message);

//     await test.step('Publish a post and locate it in the feed', async () => {
//       await buzzPage.open();
//       await buzzPage.publish(message);
//       await expect(buzzPage.successToast).toBeVisible();
//     //   await expect(post).toBeVisible({ timeout: 10_000 });
//     });

//     await test.step('Delete the post and verify it disappears', async () => {
//     //   await expect(buzzPage.successToast).toBeHidden();
//       await buzzPage.deletePost(message);
//       await expect(buzzPage.successToast).toBeVisible();
//       await expect(post).toHaveCount(0, { timeout: 10_000 });
//     });
//   });
});