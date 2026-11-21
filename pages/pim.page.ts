import type { Page } from '@playwright/test';
import { pimLocators } from '../locators/pim.locators';

type EmployeeDetails = {
    firstName: string;
    lastName: string;
    employeeId: string;
};

export class PimPage {
    constructor(private readonly page: Page) {}

    get firstNameInput() {
        return this.page.locator(pimLocators.firstName);
    }

    get lastNameInput() {
        return this.page.locator(pimLocators.lastName);
    }

    get employeeIdInput() {
        return this.page.locator(pimLocators.fieldGroup)
        .filter({ has: this.page.getByText(pimLocators.employeeIdLabel, { exact: true }) })
        .locator('input');
    }

    async openAddEmployee(): Promise<void> {
        await this.page
        .getByRole('link', { name: pimLocators.menuLink, exact: true }).click();

        await this.page
        .getByRole('link', { name: pimLocators.addEmployeeLink, exact: true }).click();
    }

    async fillEmployeeDetails(employee: EmployeeDetails): Promise<void> {
        await this.firstNameInput.fill(employee.firstName);
        await this.lastNameInput.fill(employee.lastName);
        await this.employeeIdInput.fill(employee.employeeId);
    }

    async saveEmployee(): Promise<void> {
        await this.page.getByRole('button', { name: pimLocators.saveButton, exact: true }).click();
    }

    get firstNameError() {
        return this.page.locator(pimLocators.fieldGroup)
            .filter({ has: this.firstNameInput }).locator(pimLocators.fieldError).first();
    }

    get lastNameError() {
        return this.page.locator(pimLocators.fieldGroup)
            .filter({ has: this.lastNameInput }).locator(pimLocators.fieldError).nth(1);
    }
}