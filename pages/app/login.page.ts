import { expect, type Locator, type Page } from '@playwright/test';
import { AppRoutes } from '../../enums/app/app';

/** The sign-in page and its feedback selectors. */
export class LoginPage {
    constructor(private readonly page: Page) {}

    // ==================== Locators ====================

    get emailInput(): Locator {
        return this.page.getByTestId('email');
    }

    get passwordInput(): Locator {
        return this.page.getByTestId('password');
    }

    get submitButton(): Locator {
        return this.page.getByTestId('login-submit');
    }

    /** Server-side rejection: wrong password or unknown user. */
    get errorMessage(): Locator {
        return this.page.getByTestId('login-error');
    }

    /** Client-side e-mail field validation. */
    get emailError(): Locator {
        return this.page.getByTestId('email-error');
    }

    /** Client-side password field validation. */
    get passwordError(): Locator {
        return this.page.getByTestId('password-error');
    }

    /** User menu, visible only after a successful sign-in. */
    get accountNavMenu(): Locator {
        return this.page.getByTestId('nav-menu');
    }

    // ==================== Actions ====================

    /**
     * Opens the sign-in page and waits for the form to render.
     * @returns {Promise<void>} Resolves when the submit button is visible.
     */
    async open(): Promise<void> {
        await this.page.goto(AppRoutes.LOGIN);
        await expect(this.submitButton).toBeVisible();
    }

    /**
     * Fills the form and submits it. Does not assert the outcome; the spec
     * does, because valid and invalid credentials end on different pages.
     * @param {string} email Customer e-mail.
     * @param {string} password Customer password.
     * @returns {Promise<void>} Resolves after the submit click.
     */
    async signIn(email: string, password: string): Promise<void> {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.submitButton.click();
    }
}
