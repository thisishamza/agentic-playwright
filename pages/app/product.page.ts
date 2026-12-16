import { expect, type Locator, type Page } from '@playwright/test';
import { AppRoutes } from '../../enums/app/app';
import { parsePrice } from '../../helpers/util/priceUtils';

/** Product detail page: price, quantity, add to cart, CO2 rating. */
export class ProductPage {
    constructor(private readonly page: Page) {}

    // ==================== Locators ====================

    get productName(): Locator {
        return this.page.getByTestId('product-name');
    }

    get unitPriceElement(): Locator {
        return this.page.getByTestId('unit-price');
    }

    get quantityInput(): Locator {
        return this.page.getByTestId('quantity');
    }

    get addToCartButton(): Locator {
        return this.page.getByTestId('add-to-cart');
    }

    get cartBadge(): Locator {
        return this.page.getByTestId('cart-quantity');
    }

    get co2RatingBadge(): Locator {
        return this.page.getByTestId('co2-rating-badge');
    }

    /** The five grade letters; exactly one carries the `active` class. */
    get co2RatingLetters(): Locator {
        return this.co2RatingBadge.locator('.co2-letter');
    }

    // ==================== Actions ====================

    /**
     * Opens a product detail page by id.
     * @param {string} productId Product id from the catalogue.
     * @returns {Promise<void>} Resolves when the add-to-cart button renders.
     */
    async open(productId: string): Promise<void> {
        await this.page.goto(`${AppRoutes.PRODUCT}/${productId}`);
        await expect(this.addToCartButton).toBeVisible();
    }

    /**
     * Reads the displayed unit price.
     * @returns {Promise<number>} Parsed price.
     */
    async readUnitPrice(): Promise<number> {
        return parsePrice(await this.unitPriceElement.innerText());
    }

    /**
     * Sets the quantity and adds the product to the cart, then waits for the
     * cart badge to show the new count.
     * @param {number} quantity Quantity to add.
     * @returns {Promise<void>} Resolves when the badge reflects the add.
     */
    async addToCart(quantity = 1): Promise<void> {
        const before = await this.readCartBadge();
        await this.quantityInput.fill(String(quantity));
        await this.addToCartButton.click();
        await expect(this.cartBadge).toHaveText(String(before + quantity));
    }

    /**
     * Reads the active CO2 grade letter.
     * @returns {Promise<string>} The active grade, for example `D`.
     */
    async readActiveCo2Grade(): Promise<string> {
        const active = this.co2RatingLetters.locator(':scope.active');
        await expect(active).toHaveCount(1);
        return (await active.innerText()).trim();
    }

    /**
     * Reads the cart badge count. A hidden badge means an empty cart.
     * @returns {Promise<number>} Current badge count.
     */
    async readCartBadge(): Promise<number> {
        const visible = await this.cartBadge.isVisible().catch(() => false);
        return visible ? Number((await this.cartBadge.innerText()).trim()) : 0;
    }
}
