import type { Locator, Page } from '@playwright/test';
import { leaveLocators } from '../locators/leave.locators';

export class LeavePage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page
      .getByRole('link', { name: leaveLocators.menuLink, exact: true })
      .click();
  }

  async openApplyForm(): Promise<void> {
    await this.page
      .getByRole('link', { name: leaveLocators.applyLink, exact: true })
      .click();
  }

  async openMyLeave(): Promise<void> {
    await this.page
      .getByRole('link', { name: leaveLocators.myLeaveLink, exact: true })
      .click();
  }

  async openLeaveList(): Promise<void> {
    await this.page
      .getByRole('link', { name: leaveLocators.leaveListLink, exact: true })
      .click();
  }

  async applyForOneDay(leaveType: string, date: string): Promise<void> {
    await this.applyForDateRange(leaveType, date, date);
  }

  async applyForDateRange(
    leaveType: string,
    from: string,
    to: string,
  ): Promise<void> {
    const form = this.page.locator('form');

    await form.locator(leaveLocators.leaveTypeSelect).click();
    await form.getByText(leaveType, { exact: true }).click();

    const dateInputs = form.locator(leaveLocators.dateInputs);

    await dateInputs.nth(0).fill(from);
    await dateInputs.nth(0).press('Tab');
    await dateInputs.nth(1).fill(to);
    await dateInputs.nth(1).press('Tab');

    await form.getByRole('button', { name: leaveLocators.applyButton }).click();
  }

  requestRow(date: string, leaveType: string, employee?: string): Locator {
    const rows = this.page
      .locator(leaveLocators.requestRows)
      .filter({ has: this.page.getByRole('cell').filter({ hasText: date }) })
      .filter({
        has: this.page.getByRole('cell', { name: leaveType, exact: true }),
      });

    if (employee) {
      return rows.filter({
        has: this.page.getByRole('cell', { name: employee, exact: true }),
      });
    }

    return rows;
  }

  async approveRequest(row: Locator): Promise<void> {
    await row.getByRole('button', { name: leaveLocators.approveButton }).click();
  }
}