import { expect, type Locator, type Page } from '@playwright/test';

/** Billing address fields; each one is optional, so a spec sets only what it needs. */
export type BillingAddress = {
    country?: string;
    postalCode?: string;
    houseNumber?: string;
    street?: string;
    city?: string;
    state?: string;
};

/** Credit card fields. */
export type CreditCard = {
    number: string;
    expiration: string;
    cvv: string;
    cardHolder: string;
};

/** Four-step checkout: sign-in, billing, payment method, confirmation. */
export class CheckoutPage {
    constructor(private readonly page: Page) {}

    // ==================== Locators ====================

    get proceedAfterSignInBtn(): Locator {
        return this.page.getByTestId('proceed-2');
    }

    get countrySelect(): Locator {
        return this.page.getByTestId('country');
    }

    get postalCodeInput(): Locator {
        return this.page.getByTestId('postal_code');
    }

    get houseNumberInput(): Locator {
        return this.page.getByTestId('house_number');
    }

    get streetInput(): Locator {
        return this.page.getByTestId('street');
    }

    get cityInput(): Locator {
        return this.page.getByTestId('city');
    }

    get stateInput(): Locator {
        return this.page.getByTestId('state');
    }

    get proceedToPaymentBtn(): Locator {
        return this.page.getByTestId('proceed-3');
    }

    get paymentMethodSelect(): Locator {
        return this.page.getByTestId('payment-method');
    }

    get finishButton(): Locator {
        return this.page.getByTestId('finish');
    }

    get creditCardNumberInput(): Locator {
        return this.page.getByTestId('credit_card_number');
    }

    get expirationDateInput(): Locator {
        return this.page.getByTestId('expiration_date');
    }

    get cvvInput(): Locator {
        return this.page.getByTestId('cvv');
    }

    get cardHolderNameInput(): Locator {
        return this.page.getByTestId('card_holder_name');
    }

    get bankNameInput(): Locator {
        return this.page.getByTestId('bank_name');
    }

    get accountNameInput(): Locator {
        return this.page.getByTestId('account_name');
    }

    get accountNumberInput(): Locator {
        return this.page.getByTestId('account_number');
    }

    get paymentSuccessMessage(): Locator {
        return this.page.getByTestId('payment-success-message');
    }

    /** Confirmation has no data-test hook; asserted by rendered text. */
    get orderConfirmation(): Locator {
        return this.page.getByText(/Thanks for your order!/i);
    }

    get invoiceNumber(): Locator {
        return this.page.getByText(/Your invoice number is INV-\d+/i);
    }

    // ==================== Actions ====================

    /**
     * Leaves the embedded sign-in step and waits for the billing form.
     * @returns {Promise<void>} Resolves when the country select renders.
     */
    async proceedAfterSignIn(): Promise<void> {
        await this.proceedAfterSignInBtn.click();
        await expect(this.countrySelect).toBeVisible();
    }

    /**
     * Fills the billing fields that the caller provides.
     *
     * Measured on the live app (v2.5): the step calls `GET /users/me` up to
     * three times after it renders. The last response lands about 500 ms after
     * the first fill and resets the form to the saved profile address, which
     * clears postal code, house number and state, so a single fill can be
     * discarded. The retry re-applies the whole address until the next-step
     * button reports the form as valid.
     * @param {BillingAddress} address Fields to set.
     * @returns {Promise<void>} Resolves when the form is valid and next is enabled.
     */
    async fillBillingAddress(address: BillingAddress = {}): Promise<void> {
        await expect(async () => {
            await this._setBillingFields(address);
            await expect(this.proceedToPaymentBtn).toBeEnabled({
                timeout: 1_000,
            });
        }, 'billing form must accept the address and enable the next step').toPass(
            { timeout: 15_000 }
        );
    }

    /** Writes the provided billing fields; used by the retrying fill above. */
    private async _setBillingFields(address: BillingAddress): Promise<void> {
        const { country, postalCode, houseNumber, street, city, state } =
            address;
        if (country !== undefined) {
            await this.countrySelect.selectOption(country);
        }
        if (postalCode !== undefined) {
            await this.postalCodeInput.fill(postalCode);
        }
        if (houseNumber !== undefined) {
            await this.houseNumberInput.fill(houseNumber);
        }
        if (street !== undefined) await this.streetInput.fill(street);
        if (city !== undefined) await this.cityInput.fill(city);
        if (state !== undefined) await this.stateInput.fill(state);
    }

    /**
     * Continues to the payment step and waits for the method select.
     * @returns {Promise<void>} Resolves when the payment form renders.
     */
    async proceedToPayment(): Promise<void> {
        await this.proceedToPaymentBtn.click();
        await expect(this.paymentMethodSelect).toBeVisible();
    }

    /**
     * Chooses the payment method, which swaps the visible fields.
     * @param {string} value Method value, for example `credit-card`.
     * @returns {Promise<void>} Resolves after the selection.
     */
    async selectPaymentMethod(value: string): Promise<void> {
        await this.paymentMethodSelect.selectOption(value);
    }

    /**
     * Fills every credit card field.
     *
     * The demo validates the cardholder name: a title or punctuation keeps the
     * finish button disabled. `generateCreditCard` builds a name the demo
     * accepts, so no retry is needed here.
     * @param {CreditCard} card Card details.
     * @returns {Promise<void>} Resolves after the last fill.
     */
    async fillCreditCard(card: CreditCard): Promise<void> {
        await this.creditCardNumberInput.fill(card.number);
        await this.expirationDateInput.fill(card.expiration);
        await this.cvvInput.fill(card.cvv);
        await this.cardHolderNameInput.fill(card.cardHolder);
    }

    /**
     * Pays and waits for the success message.
     * @returns {Promise<void>} Resolves when payment is accepted.
     */
    async confirmPayment(): Promise<void> {
        await this.finishButton.click();
        await expect(this.paymentSuccessMessage).toBeVisible();
    }

    /**
     * Finishes the order and waits for the confirmation text.
     * @returns {Promise<void>} Resolves when the confirmation renders.
     */
    async completeOrder(): Promise<void> {
        await this.finishButton.click();
        await expect(this.orderConfirmation).toBeVisible();
    }
}
