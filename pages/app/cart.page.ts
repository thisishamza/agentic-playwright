import { expect, type Locator, type Page } from '@playwright/test';
import { appConfig } from '../../config/app';
import { ApiEndpoints, AppRoutes } from '../../enums/app/app';
import { parsePrice } from '../../helpers/util/priceUtils';

/** One cart row, with every price parsed from the DOM. */
export type CartLine = {
    name: string;
    unit: number;
    qty: number;
    line: number;
};

/** Shape of the cart response; used only to wait for the rendered rows. */
type CartBody = {
    cart_items: unknown[];
};

/** Shopping cart: line reads, quantity changes, removal, checkout entry. */
export class CartPage {
    constructor(private readonly page: Page) {}

    // ==================== Locators ====================

    get cartTotalElement(): Locator {
        return this.page.getByTestId('cart-total');
    }

    get proceedToCheckoutBtn(): Locator {
        return this.page.getByTestId('proceed-1');
    }

    /** Cart rows. There is no row hook, so rows carry a product-title child. */
    rows(): Locator {
        return this.page
            .locator('tr')
            .filter({ has: this.page.getByTestId('product-title') });
    }

    /** The single row for a product, matched on its exact title. */
    rowForItem(name: string): Locator {
        return this.rows().filter({
            has: this.page
                .getByTestId('product-title')
                .and(this.page.getByText(name, { exact: true })),
        });
    }

    // ==================== Actions ====================

    /**
     * Opens the cart and waits for this tab's cart data to render.
     *
     * The app stores its cart id in this tab's sessionStorage. A fresh page has
     * no cart, and zero rows alone cannot distinguish loading from empty, so
     * the response is the synchronization target.
     * @returns {Promise<void>} Resolves when the rows match the response.
     */
    async open(): Promise<void> {
        const cartId = this.page.url().startsWith(`${appConfig.appUrl}/`)
            ? await this.page.evaluate(() => sessionStorage.getItem('cart_id'))
            : null;
        const cartUrl = `${appConfig.apiUrl}${ApiEndpoints.CARTS}/${cartId}`;

        const [response] = await Promise.all([
            cartId
                ? this.page.waitForResponse(
                      (response) =>
                          response.url() === cartUrl &&
                          response.request().method() === 'GET'
                  )
                : Promise.resolve(null),
            this.page.goto(AppRoutes.CHECKOUT),
        ]);

        // No test hook on the component shell; confirmed in the live DOM.
        await expect(this.page.locator('app-cart')).toBeAttached();

        if (!response) return;

        if (response.status() === 404) {
            // The cart no longer exists server-side, for example after an order
            // is placed while sessionStorage still holds its id. An absent cart
            // is an empty cart: wait for the rendered empty state.
            await expect(this.rows()).toHaveCount(0);
            return;
        }

        expect(
            response.ok(),
            `Loading cart returned HTTP ${response.status()}`
        ).toBeTruthy();
        const cart = (await response.json()) as CartBody;
        await expect(this.rows()).toHaveCount(cart.cart_items.length);
        if (cart.cart_items.length > 0) {
            await expect(this.cartTotalElement).toBeVisible();
        }
    }

    /**
     * Reads every cart row with its parsed prices and quantity.
     * @returns {Promise<CartLine[]>} One entry per row.
     */
    async readLines(): Promise<CartLine[]> {
        const rows = this.rows();
        const count = await rows.count();
        const results: CartLine[] = [];

        for (let i = 0; i < count; i++) {
            // Enumerate every row; position does not identify a product.
            const row = rows.nth(i);
            results.push({
                name: (
                    await row.getByTestId('product-title').innerText()
                ).trim(),
                unit: parsePrice(
                    await row.getByTestId('product-price').innerText()
                ),
                qty: Number(
                    await row.getByTestId('product-quantity').inputValue()
                ),
                line: parsePrice(
                    await row.getByTestId('line-price').innerText()
                ),
            });
        }
        return results;
    }

    /**
     * Reads the cart total.
     * @returns {Promise<number>} Parsed total.
     */
    async readTotal(): Promise<number> {
        return parsePrice(await this.cartTotalElement.innerText());
    }

    /**
     * Sets the quantity of one row and waits until its arithmetic reconciles.
     * @param {string} itemName Exact product name.
     * @param {number} qty New quantity.
     * @returns {Promise<void>} Resolves when line total equals unit x qty.
     */
    async updateQuantity(itemName: string, qty: number): Promise<void> {
        const row = this.rowForItem(itemName);
        const input = row.getByTestId('product-quantity');
        await input.fill(String(qty));
        await input.press('Tab');
        // Angular updates line-price after the change event; wait for it.
        await expect(async () => {
            const unit = parsePrice(
                await row.getByTestId('product-price').innerText()
            );
            const line = parsePrice(
                await row.getByTestId('line-price').innerText()
            );
            expect(line).toBeCloseTo(unit * qty, 2);
        }).toPass({ timeout: 5000 });
    }

    /**
     * Removes one product row.
     * @param {string} itemName Exact product name.
     * @returns {Promise<void>} Resolves when the row is gone.
     */
    async removeItem(itemName: string): Promise<void> {
        const row = this.rowForItem(itemName);
        // The remove control has no data-test hook: .btn-danger inside the row.
        await row.locator('a.btn-danger').click();
        await expect(row).toHaveCount(0);
    }

    /**
     * Empties this tab's cart. Idempotent: an empty cart is a no-op.
     * @returns {Promise<void>} Resolves when no rows remain.
     */
    async emptyCart(): Promise<void> {
        await this.open();
        let remaining = await this.rows().count();
        while (remaining > 0) {
            // Every remaining row must go, so picking the first is intentional.
            await this.rows().first().locator('a.btn-danger').click();
            await expect(this.rows()).toHaveCount(remaining - 1);
            remaining -= 1;
        }
    }

    /**
     * Starts checkout from the cart.
     * @returns {Promise<void>} Resolves after the click.
     */
    async proceedToCheckout(): Promise<void> {
        await this.proceedToCheckoutBtn.click();
    }
}
