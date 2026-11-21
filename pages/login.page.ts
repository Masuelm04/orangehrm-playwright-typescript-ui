import type { Page } from '@playwright/test';
import { loginLocators } from '../locators/login.locators';

export class LoginPage {
    constructor(private readonly page: Page) {}

    async goto(): Promise<void> {
        await this.page.goto('/');
    }

    async signIn(username: string, password: string): Promise<void> {
        await this.page.locator(loginLocators.username).fill(username);
        await this.page.locator(loginLocators.password).fill(password);
        await this.page.locator(loginLocators.submit).click();
    }
}