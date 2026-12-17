import { appConfig } from '../../config/app';
import { AppRoutes, StorageStatePaths } from '../../enums/app/app';
import { expect, test as setup } from '../../fixtures/pom/test-options';

/**
 * Signs the demo customer in once and saves the browser storage state.
 * `chromium-e2e` depends on this project, so the checkout journey starts
 * authenticated without signing in inside the test.
 */
setup('authenticate as customer', async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.signIn(appConfig.email, appConfig.password);

    await expect(page).toHaveURL(new RegExp(AppRoutes.ACCOUNT));
    await expect(loginPage.accountNavMenu).toBeVisible();

    await page.context().storageState({ path: StorageStatePaths.APP });
});
