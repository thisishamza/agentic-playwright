import { test as base } from '@playwright/test';
import { appConfig } from '../../config/app';
import { CartPage } from '../../pages/app/cart.page';
import { CheckoutPage } from '../../pages/app/checkout.page';
import { HomePage } from '../../pages/app/home.page';
import { LoginPage } from '../../pages/app/login.page';
import { ProductPage } from '../../pages/app/product.page';

/** Page-object fixtures available to every spec. */
export type PageObjectFixtures = {
    loginPage: LoginPage;
    homePage: HomePage;
    productPage: ProductPage;
    cartPage: CartPage;
    checkoutPage: CheckoutPage;
    /** Clears cookies, permissions and web storage so the test starts signed out. */
    resetStorageState: () => Promise<void>;
};

/**
 * Extended test with one fixture per page object.
 * Specs import `test` and `expect` from `fixtures/pom/test-options`.
 *
 * @example
 * ```ts
 * test('opens the login page', async ({ loginPage }) => {
 *     await loginPage.open();
 * });
 * ```
 */
export const test = base.extend<PageObjectFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    homePage: async ({ page }, use) => {
        await use(new HomePage(page));
    },

    productPage: async ({ page }, use) => {
        await use(new ProductPage(page));
    },

    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },

    checkoutPage: async ({ page }, use) => {
        await use(new CheckoutPage(page));
    },

    resetStorageState: async ({ context, page }, use) => {
        await use(async () => {
            await context.clearCookies();
            await context.clearPermissions();
            // Web storage is per origin: the page must be on the app before
            // sessionStorage (where the cart id lives) can be cleared.
            await page.goto(appConfig.appUrl, {
                waitUntil: 'domcontentloaded',
            });
            await page.evaluate(() => {
                window.localStorage.clear();
                window.sessionStorage.clear();
            });
        });
    },
});
