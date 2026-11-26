import type { Locator, Page } from '@playwright/test';
import { recruitmentLocators } from '../locators/recruitment.locators';

export class RecruitmentPage {
  constructor(private readonly page: Page) {}

  private get emailGroup(): Locator {
    return this.page.locator(recruitmentLocators.fieldGroup).filter({
      has: this.page.getByText(recruitmentLocators.emailLabel),
    });
  }

  get emailError(): Locator {
    return this.emailGroup.locator(recruitmentLocators.fieldError);
  }

  async openAddCandidate(): Promise<void> {
    await this.page
      .getByRole('link', { name: recruitmentLocators.menuLink, exact: true })
      .click();

    await this.page
      .getByRole('button', { name: recruitmentLocators.addButton })
      .click();
  }

  async fillCandidate(firstName: string, lastName: string, email: string): Promise<void> {
    await this.page.locator(recruitmentLocators.firstName).fill(firstName);
    await this.page.locator(recruitmentLocators.lastName).fill(lastName);
    await this.emailInput.fill(email);
  }

  async save(): Promise<void> {
    await this.page
      .getByRole('button', { name: recruitmentLocators.saveButton, exact: true })
      .click();
  }

  get emailInput(): Locator {
    return this.emailGroup.getByRole('textbox');
  }

  async attachResume(fileName: string, content: string): Promise<void> {
    await this.page.locator(recruitmentLocators.resumeInput).setInputFiles({
        name: fileName, mimeType: 'text/plain', buffer: Buffer.from(content, 'utf8'),
    });
  }

  attachedResume(fileName: string): Locator {
    return this.page.getByText(fileName, { exact: true });
  }
}