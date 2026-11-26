import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { PimPage } from '../pages/pim.page';
import { BuzzPage } from '../pages/buzz.page';
import { RecruitmentPage } from '../pages/recruitment.page';
import { JobTitlesPage } from '../pages/job-titles.page';

type PageFixtures = {
    loginPage: LoginPage;
    pimPage: PimPage;
    buzzPage: BuzzPage;
    recruitmentPage: RecruitmentPage;
    jobTitlesPage: JobTitlesPage;
};

export const test = base.extend<PageFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    pimPage: async ({ page }, use) => {
        await use(new PimPage(page));
    },
    buzzPage: async ({ page }, use) => {
        await use(new BuzzPage(page));
    },
    recruitmentPage: async ({ page }, use) => {
        await use(new RecruitmentPage(page));
    },
    jobTitlesPage: async ({ page }, use) => {
        await use(new JobTitlesPage(page));
    },
});

export { expect } from '@playwright/test';