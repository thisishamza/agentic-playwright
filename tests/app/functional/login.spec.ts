import type { Locator } from '@playwright/test';
import { appConfig } from '../../../config/app';
import { AppRoutes } from '../../../enums/app/app';
import { expect, test } from '../../../fixtures/pom/test-options';
import { LoginPage } from '../../../pages/app/login.page';
import {
    INVALID_LOGIN_ATTEMPTS,
    type LoginErrorKind,
} from '../../../test-data/static/app/invalidCredentials';

/** Maps an expected error kind to its page-object feedback locator. */
const errorLocator = (loginPage: LoginPage, kind: LoginErrorKind): Locator => {
    switch (kind) {
        case 'email-required':
            return loginPage.emailError;
        case 'password-required':
            return loginPage.passwordError;
        case 'email-format':
            return loginPage.emailError;
        case 'invalid-credentials':
            return loginPage.errorMessage;
    }
};

test.describe('Login', () => {
    test.beforeEach(async ({ resetStorageState, loginPage }) => {
        await resetStorageState();
        await loginPage.open();
    });

    test(
        'signs in with valid customer credentials',
        { tag: '@smoke' },
        async ({ loginPage, page }) => {
            await test.step('WHEN the customer submits valid credentials', async () => {
                await loginPage.signIn(appConfig.email, appConfig.password);
            });

            await test.step('THEN they land on the account page with the user menu visible', async () => {
                await expect(page).toHaveURL(new RegExp(AppRoutes.ACCOUNT));
                await expect(loginPage.accountNavMenu).toBeVisible();
            });
        }
    );

    for (const {
        description,
        email,
        password,
        expectedError,
        expectedMessage,
    } of INVALID_LOGIN_ATTEMPTS) {
        test(
            `rejects login: ${description}`,
            { tag: '@regression' },
            async ({ loginPage, page }) => {
                await test.step('WHEN the customer submits invalid credentials', async () => {
                    await loginPage.signIn(email, password);
                });

                await test.step('THEN the login page shows the expected feedback', async () => {
                    await expect(page).toHaveURL(new RegExp(AppRoutes.LOGIN));
                    await expect(
                        errorLocator(loginPage, expectedError)
                    ).toContainText(expectedMessage);
                });
            }
        );
    }
});
