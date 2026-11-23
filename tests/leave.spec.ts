import { environment } from '../configurations/environment';
import { expect, test } from '../fixtures/test';
import { leaveLocators } from '../locators/leave.locators';
import { LoginPage } from '../pages/login.page';
import { LeavePage } from '../pages/leave.page';

test('Leave is accessible to the employee and administrator', async ({
  browser,
  loginPage,
  page,
}) => {
  const { baseURL, username, password, employeeUsername, employeePassword } =
    environment;

  if (!username || !password || !employeeUsername || !employeePassword) {
    throw new Error('Set the OrangeHRM admin and employee credentials in .env.');
  }

  const employeeContext = await browser.newContext({ baseURL });

  try {
    const employeePage = await employeeContext.newPage();
    const employeeLoginPage = new LoginPage(employeePage);

    await test.step('Sign in as the employee and open Leave', async () => {
      await employeeLoginPage.goto();
      await employeeLoginPage.signIn(employeeUsername, employeePassword);

      await employeePage
        .getByRole('link', { name: leaveLocators.menuLink, exact: true })
        .click();

      await expect(employeePage).toHaveURL(/\/leave\//);
    });

    await test.step('Sign in as the administrator and open Leave', async () => {
      await loginPage.goto();
      await loginPage.signIn(username, password);

      await page
        .getByRole('link', { name: leaveLocators.menuLink, exact: true })
        .click();

      await expect(page).toHaveURL(/\/leave\//);
    });
  } finally {
    await employeeContext.close();
  }
});

test('LEAVE-01 employee can see their approved leave', async ({ browser, loginPage, page }) => {
  const { baseURL, username, password, employeeUsername, employeePassword, leaveDate } = environment;

  if (!username || !password || !employeeUsername || !employeePassword) {
    throw new Error('Set the OrangeHRM admin and employee credentials in .env.');
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(leaveDate)) {
    throw new Error('Set ORANGEHRM_LEAVE_DATE in .env using yyyy-mm-dd.');
  }

  const employeeName = 'Elena QA';
  const leaveType = 'QA Personal Leave';
  const adminLeavePage = new LeavePage(page);
  const employeeContext = await browser.newContext({ baseURL });

  try {
    const employeePage = await employeeContext.newPage();
    const employeeLoginPage = new LoginPage(employeePage);
    const employeeLeavePage = new LeavePage(employeePage);

    await test.step('Submit a one-day leave request as the employee', async () => {
      await employeeLoginPage.goto();
      await employeeLoginPage.signIn(employeeUsername, employeePassword);
      await employeeLeavePage.open();
      await employeeLeavePage.openApplyForm();
      await employeeLeavePage.applyForOneDay(leaveType, leaveDate);
      await employeeLeavePage.openMyLeave();

      const request = employeeLeavePage.requestRow(leaveDate, leaveType);
      await expect(request).toHaveCount(1);
      await expect(request.getByText(leaveLocators.pendingStatus)).toBeVisible();
    });

    await test.step('Approve the pending request as the administrator', async () => {
      await loginPage.goto();
      await loginPage.signIn(username, password);
      await adminLeavePage.open();
      await adminLeavePage.openLeaveList();

      const request = adminLeavePage.requestRow(leaveDate, leaveType, employeeName);
      await expect(request).toHaveCount(1);
      await expect(request.getByText(leaveLocators.pendingStatus)).toBeVisible();
      await adminLeavePage.approveRequest(request);
    });

    await test.step('Verify the employee sees the request as scheduled', async () => {
      await expect(async () => {
        await employeePage.reload();

        const request = employeeLeavePage.requestRow(leaveDate, leaveType);
        await expect(request.getByText(leaveLocators.scheduledStatus)).toBeVisible({
          timeout: 2_000,
        });
      }).toPass({ timeout: 10_000 });
    });
  } finally {
    await employeeContext.close();
  }
});

test('LEAVE-02 rejects a request that exceeds the available balance', async ({
  loginPage,
  page,
}) => {
  const {
    employeeUsername,
    employeePassword,
    leaveExcessFrom,
    leaveExcessTo,
  } = environment;

  if (!employeeUsername || !employeePassword) {
    throw new Error('Set the OrangeHRM employee credentials in .env.');
  }

  const isoDate = /^\d{4}-\d{2}-\d{2}$/;

  if (
    !isoDate.test(leaveExcessFrom) ||
    !isoDate.test(leaveExcessTo) ||
    leaveExcessFrom >= leaveExcessTo
  ) {
    throw new Error(
      'Set ORANGEHRM_LEAVE_EXCESS_FROM and ORANGEHRM_LEAVE_EXCESS_TO in yyyy-mm-dd.',
    );
  }

  const leavePage = new LeavePage(page);

  const applyFormUrl = await test.step('Open the employee leave form', async () => {
    await loginPage.goto();
    await loginPage.signIn(employeeUsername, employeePassword);
    await leavePage.open();
    await leavePage.openApplyForm();
    await expect(
      page.getByRole('button', { name: leaveLocators.applyButton }),
    ).toBeVisible();

    return page.url();
  });

  await test.step('Request more days than the available balance', async () => {
    await leavePage.applyForDateRange(
      'QA Personal Leave',
      leaveExcessFrom,
      leaveExcessTo,
    );
  });

  await test.step('Verify the insufficient balance message', async () => {
    await expect(
      page.getByText(leaveLocators.insufficientBalanceMessage),
    ).toBeVisible();
    await expect(page).toHaveURL(applyFormUrl);
  });
});