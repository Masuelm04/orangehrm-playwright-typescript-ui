import type { Locator, Page } from '@playwright/test';
import { buzzLocators } from '../locators/buzz.locators';

export class BuzzPage {
  constructor(private readonly page: Page) {}

  get postInput(): Locator {
    return this.page.locator(buzzLocators.postInput);
  }

  async open(): Promise<void> {
    await this.page
      .getByRole('link', { name: buzzLocators.menuLink, exact: true })
      .click();
  }

  async publish(message: string): Promise<void> {
    await this.postInput.fill(message);
    await this.page
      .getByRole('button', { name: buzzLocators.publishButton })
      .click();
  }

  post(message: string): Locator {
    return this.page.getByText(message, { exact: true });
  }

  get successToast(): Locator {
    return this.page.locator(buzzLocators.successToast);
  }

  async deletePost(message: string): Promise<void> {
    const card = this.page.locator(buzzLocators.postCard).filter({ has: this.post(message) });

    await card.locator(buzzLocators.postMenuButton).click();
    await card.getByRole('menu').getByText(buzzLocators.deletePostOption).click();
    await this.page.getByRole('dialog').getByRole('button', { name: buzzLocators.confirmDeleteButton }).click();
  }
}
