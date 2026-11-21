import { randomBytes } from 'node:crypto';
import { environment } from '../configurations/environment';
import { expect, test } from '../fixtures/test';
import { pimLocators } from '../locators/pim.locators';

test.describe('PIM — Add employee', () => {
  test.beforeEach(async ({ loginPage }) => {
    const { username, password } = environment;

    if (!username || !password) {
      throw new Error(
        'Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD in your .env file.',
      );
    }

    await loginPage.goto();
    await loginPage.signIn(username, password);
  });

  test('PIM-01 creates an employee and displays their personal details', async ({ page, pimPage }) => {
    const employee = {
      firstName: 'Ana',
      lastName: 'Matos',
      employeeId: `QA${randomBytes(4).toString('hex').toUpperCase()}`,
    };

    await test.step('Open the Add Employee form', async () => {
      await pimPage.openAddEmployee();
      await expect(pimPage.firstNameInput).toBeVisible();
    });

    await test.step('Save the new employee', async () => {
      await pimPage.fillEmployeeDetails(employee);
      await pimPage.saveEmployee();
    });

    await test.step('Verify the employee personal details', async () => {
      await expect(page).toHaveURL(pimLocators.personalDetailsPath);
      await expect(pimPage.firstNameInput).toHaveValue(employee.firstName);
      await expect(pimPage.lastNameInput).toHaveValue(employee.lastName);
      await expect(pimPage.employeeIdInput).toHaveValue(employee.employeeId);
    });
  });

  test('PIM-02 requires first and last name', async ({ page, pimPage }) => {
    await test.step('Open the Add Employee form', async () => {
      await pimPage.openAddEmployee();
      await expect(pimPage.firstNameInput).toHaveValue('');
      await expect(pimPage.lastNameInput).toHaveValue('');
    });

    const addEmployeeUrl = page.url();

    await test.step('Submit the form with both names empty', async () => {
      await pimPage.saveEmployee();
    });

    await test.step('Verify required errors for both fields', async () => {
      const requiredMessage = /^(obligatorio|requerido|required)$/i;

      await expect(pimPage.firstNameError).toBeVisible();
      await expect(pimPage.firstNameError).toHaveText(requiredMessage);
      await expect(pimPage.lastNameError).toBeVisible();
      await expect(pimPage.lastNameError).toHaveText(requiredMessage);
      await expect(page).toHaveURL(addEmployeeUrl);
    });
  });

  test('PIM-03 finds an employee by ID', async ({ page, pimPage }) => {
    const employee = {
      firstName: 'Ana',
      lastName: 'Matos',
      employeeId: `QA${randomBytes(4).toString('hex').toUpperCase()}`,
    };

    await test.step('Create an employee for the search', async () => {
      await pimPage.openAddEmployee();
      await pimPage.fillEmployeeDetails(employee);
      await pimPage.saveEmployee();

      await expect(page).toHaveURL(pimLocators.personalDetailsPath);
    });

    await test.step('Search the employee list by ID', async () => {
      await pimPage.openEmployeeList();
      await pimPage.searchByEmployeeId(employee.employeeId);
    });

    await test.step('Verify the search returns only the matching employee', async () => {
      const matchingRow = pimPage.employeeRows.filter({
        has: page.getByRole('cell', {
          name: employee.employeeId,
          exact: true,
        }),
      });

      await expect(matchingRow).toHaveCount(1);
      await expect(pimPage.employeeRows).toHaveCount(1);

      await expect(
        matchingRow.getByRole('cell', {
          name: employee.firstName,
          exact: true,
        }),
      ).toBeVisible();

      await expect(
        matchingRow.getByRole('cell', {
          name: employee.lastName,
          exact: true,
        }),
      ).toBeVisible();
    });
  });

  test('PIM-04 persists an updated employee last name', async ({ page, pimPage }) => {
    const employee = {
      firstName: 'Ana',
      lastName: 'Matos',
      employeeId: `QA${randomBytes(4).toString('hex').toUpperCase()}`,
    };
    const updatedLastName = 'Reyes';

    await test.step('Create an employee for the update', async () => {
      await pimPage.openAddEmployee();
      await pimPage.fillEmployeeDetails(employee);
      await pimPage.saveEmployee();
      await expect(page).toHaveURL(pimLocators.personalDetailsPath);
    });

    await test.step('Find and open the employee by ID', async () => {
      await pimPage.openEmployeeList();
      await pimPage.searchByEmployeeId(employee.employeeId);
      await pimPage.openEmployeeForEditing(employee.employeeId);

      await expect(pimPage.employeeIdInput).toHaveValue(employee.employeeId);
      await expect(pimPage.lastNameInput).toHaveValue(employee.lastName);
    });

    await test.step('Update and save the last name', async () => {
      await expect(pimPage.successToast).toBeHidden();
      await pimPage.changeLastName(updatedLastName);
      await pimPage.saveEmployee();
      await expect(pimPage.successToast).toBeVisible();
    });

    await test.step('Reopen the profile and verify the saved last name', async () => {
      await pimPage.openEmployeeList();
      await pimPage.searchByEmployeeId(employee.employeeId);
      await pimPage.openEmployeeForEditing(employee.employeeId);

      await expect(pimPage.employeeIdInput).toHaveValue(employee.employeeId);
      await expect(pimPage.firstNameInput).toHaveValue(employee.firstName);
      await expect(pimPage.lastNameInput).toHaveValue(updatedLastName);
    });
  });
});