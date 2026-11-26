import type { Locator, Page } from '@playwright/test';
import { jobTitlesLocators } from '../locators/job-titles.locators';

export class JobTitlesPage {
  constructor(private readonly page: Page) {}

  private get titleGroup(): Locator {
    return this.page.locator(jobTitlesLocators.fieldGroup).filter({
      has: this.page.getByText(jobTitlesLocators.titleLabel),
    });
  }

  get titleInput(): Locator {
    return this.titleGroup.getByRole('textbox');
  }

  get titleError(): Locator {
    return this.titleGroup.locator(jobTitlesLocators.fieldError);
  }

  get successToast(): Locator {
    return this.page.locator(jobTitlesLocators.successToast);
  }

  async openAddForm(): Promise<void> {
    await this.page.goto(jobTitlesLocators.addPath);
  }

  async saveTitle(title: string): Promise<void> {
    await this.titleInput.fill(title);
    await this.page
      .getByRole('button', { name: jobTitlesLocators.saveButton, exact: true })
      .click();
  }
}
