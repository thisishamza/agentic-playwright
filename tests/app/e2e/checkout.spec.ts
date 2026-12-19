import { expect, test } from '../../../fixtures/pom/test-options';
import { CartPage } from '../../../pages/app/cart.page';
import { BILLING_ADDRESS } from '../../../test-data/static/app/billing';
import { generateCreditCard } from '../../../test-data/factories/app/payment.factory';

// Two in-stock hand tools with stable, unique names. Products are looked up by
// name at runtime — ULIDs regenerate across demo resets.
const PLIERS = { name: 'Pliers' };
const HAMMER = { name: 'Hammer' };

type ExpectedItem = { name: string; qty: number };

/**
 * Retries the whole DOM read and calculation: a row and the footer may update
 * at different times. All prices still come from the page, never the API.
 */
async function expectCart(
    cartPage: CartPage,
    expectedItems: ExpectedItem[]
): Promise<void> {
    await expect(async () => {
        const lines = await cartPage.readLines();
        expect(lines).toHaveLength(expectedItems.length);
        expect(lines.map(({ name, qty }) => ({ name, qty }))).toEqual(
            expect.arrayContaining(expectedItems)
        );
        for (const line of lines) {
            expect(line.line, `Line total for ${line.name}`).toBeCloseTo(
                line.unit * line.qty,
                2
            );
        }
        const expectedTotal = lines.reduce((sum, line) => sum + line.line, 0);
        expect(await cartPage.readTotal()).toBeCloseTo(expectedTotal, 2);
    }).toPass({ timeout: 10_000 });
}

test.describe('Featured multi-item checkout', () => {
    test.beforeEach(async ({ cartPage }) => {
        await cartPage.emptyCart();
    });

    test(
        'multi-item checkout: quantity change, remove, DOM-parsed arithmetic, method-specific payment fields, confirmation',
        { tag: '@e2e' },
        async ({ homePage, productPage, cartPage, checkoutPage }) => {
            await test.step('GIVEN customer adds Pliers and Hammer from their PDPs', async () => {
                await homePage.open();
                await homePage.openProductByName(PLIERS.name);
                await productPage.addToCart(1);
                await homePage.open();
                await homePage.openProductByName(HAMMER.name);
                await productPage.addToCart(1);
            });

            await test.step('THEN both distinct products and their combined total are correct', async () => {
                await cartPage.open();
                await expectCart(cartPage, [
                    { name: PLIERS.name, qty: 1 },
                    { name: HAMMER.name, qty: 1 },
                ]);
            });

            await test.step('WHEN Pliers quantity changes to 3, both line totals and their sum update', async () => {
                await cartPage.updateQuantity(PLIERS.name, 3);
                await expectCart(cartPage, [
                    { name: PLIERS.name, qty: 3 },
                    { name: HAMMER.name, qty: 1 },
                ]);
            });

            await test.step('WHEN Hammer is removed', async () => {
                await cartPage.removeItem(HAMMER.name);
            });

            await test.step('THEN each line total equals unit × qty and cart total equals sum of lines (parsed from DOM)', async () => {
                await expectCart(cartPage, [{ name: PLIERS.name, qty: 3 }]);
            });

            await test.step('AND the payment step reveals method-specific fields per choice', async () => {
                await cartPage.proceedToCheckout();
                await checkoutPage.proceedAfterSignIn();

                await checkoutPage.fillBillingAddress(BILLING_ADDRESS);
                await checkoutPage.proceedToPayment();

                await checkoutPage.selectPaymentMethod('bank-transfer');
                await expect(checkoutPage.bankNameInput).toBeVisible();
                await expect(checkoutPage.accountNameInput).toBeVisible();
                await expect(checkoutPage.accountNumberInput).toBeVisible();
                await expect(checkoutPage.creditCardNumberInput).toBeHidden();

                await checkoutPage.selectPaymentMethod('credit-card');
                await expect(checkoutPage.creditCardNumberInput).toBeVisible();
                await expect(checkoutPage.expirationDateInput).toBeVisible();
                await expect(checkoutPage.cvvInput).toBeVisible();
                await expect(checkoutPage.cardHolderNameInput).toBeVisible();
                await expect(checkoutPage.bankNameInput).toBeHidden();
            });

            await test.step('AND the order is placed and the confirmation renders', async () => {
                await checkoutPage.fillCreditCard(generateCreditCard());
                await checkoutPage.confirmPayment();
                await checkoutPage.completeOrder();

                await expect(checkoutPage.orderConfirmation).toBeVisible();
                await expect(checkoutPage.invoiceNumber).toBeVisible();
            });
        }
    );
});
