import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { PimPage } from '../pages/pim.page';

type PageFixtures = {
    loginPage: LoginPage;
    pimPage: PimPage;
};

export const test = base.extend<PageFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    pimPage: async ({ page }, use) => {
        await use(new PimPage(page));
    },
});

export { expect } from '@playwright/test';