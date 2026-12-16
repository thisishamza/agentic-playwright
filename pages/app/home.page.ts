import { expect, type Locator, type Page } from '@playwright/test';
import { appConfig } from '../../config/app';
import { ApiEndpoints, AppRoutes } from '../../enums/app/app';
import { parsePrice } from '../../helpers/util/priceUtils';

/** One product card as it renders on the catalogue grid. */
export type ProductListing = {
    name: string;
    price: number;
};

/** Shape of the product list the UI receives; used only to wait for render. */
type ProductListBody = {
    data: Array<{ name: string; price: number; category: { name: string } }>;
};

/** Catalogue grid: search, sort, and category filter. */
export class HomePage {
    constructor(private readonly page: Page) {}

    // ==================== Locators ====================

    get sortSelect(): Locator {
        return this.page.getByTestId('sort');
    }

    get searchInput(): Locator {
        return this.page.getByTestId('search-query');
    }

    get searchSubmitBtn(): Locator {
        return this.page.getByTestId('search-submit');
    }

    get productNames(): Locator {
        return this.page.getByTestId('product-name');
    }

    get noResults(): Locator {
        return this.page.getByTestId('no-results');
    }

    /**
     * Category checkboxes use ULID `data-test` values that regenerate across
     * demo resets, so they are located by their visible label.
     */
    categoryCheckbox(labelText: string): Locator {
        return this.page.getByRole('checkbox', {
            name: labelText,
            exact: true,
        });
    }

    /**
     * Exact text, so "Pliers" does not also match "Combination Pliers".
     */
    productCardTitle(name: string): Locator {
        return this.productNames.and(
            this.page.getByText(name, { exact: true })
        );
    }

    // ==================== Actions ====================

    /**
     * Opens the catalogue home page and waits for the grid to render. Waiting
     * here means the initial product request is finished before the next
     * action, so a later `_applyAndWait` cannot capture that older response.
     * @returns {Promise<void>} Resolves when the first product card renders.
     */
    async open(): Promise<void> {
        await this.page.goto(AppRoutes.HOME);
        await expect(this.productNames.first()).toBeVisible();
    }

    /**
     * Searches for a product and opens its detail page. Searching first means
     * the product need not be on the first catalogue page.
     * @param {string} name Exact product name.
     * @returns {Promise<void>} Resolves when the product page has rendered.
     */
    async openProductByName(name: string): Promise<void> {
        await this.search(name);
        // Do not silently pick the first result if demo data has duplicates.
        await expect(this.productCardTitle(name)).toHaveCount(1);
        await this.productCardTitle(name).click();
        await expect
            .poll(() => this._readHeadingName(), {
                message: `product page heading should name "${name}"`,
            })
            .toBe(name);
        await expect(this.page.getByTestId('unit-price')).toBeVisible();
    }

    /**
     * Reads the product page heading without the optional ECO badge.
     *
     * Inspected on the live app: `[data-test="product-name"]` on the detail
     * page also holds a nested `[data-test="eco-badge"]` element, so its raw
     * text is not exactly the product name. The badge is removed on a clone
     * only, so the page is not changed and the grid headings stay untouched.
     * @returns {Promise<string>} Heading text with the badge removed.
     */
    private async _readHeadingName(): Promise<string> {
        return this.productNames.first().evaluate((element) => {
            const clone = element.cloneNode(true) as HTMLElement;
            clone.querySelector('[data-test="eco-badge"]')?.remove();
            return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
        });
    }

    /**
     * Runs a search and waits for the returned products to render.
     * @param {string} query Search text.
     * @returns {Promise<ProductListBody['data']>} The rendered products.
     */
    async search(query: string): Promise<ProductListBody['data']> {
        return this._applyAndWait(
            async () => {
                await this.searchInput.fill(query);
                await this.searchSubmitBtn.click();
            },
            {
                endpoint: ApiEndpoints.PRODUCT_SEARCH,
                completion: 'search_completed',
            }
        );
    }

    /**
     * Changes the sort order and waits for the re-rendered products.
     * @param {string} value Sort option value, for example `price,asc`.
     * @returns {Promise<ProductListBody['data']>} The rendered products.
     */
    async sortBy(value: string): Promise<ProductListBody['data']> {
        // Selecting the already-selected option need not send a request.
        if ((await this.sortSelect.inputValue()) === value) return [];
        return this._applyAndWait(() => this.sortSelect.selectOption(value), {
            completion: 'sorting_completed',
        });
    }

    /**
     * Applies a category filter and waits for the filtered products.
     * @param {string} labelText Category label.
     * @returns {Promise<ProductListBody['data']>} The rendered products.
     */
    async filterByCategory(
        labelText: string
    ): Promise<ProductListBody['data']> {
        await expect(this.categoryCheckbox(labelText)).not.toBeChecked();
        return this._applyAndWait(
            () => this.categoryCheckbox(labelText).check(),
            {
                completion: 'filter_completed',
            }
        );
    }

    /**
     * Reads every visible product card and parses its price text.
     * @returns {Promise<ProductListing[]>} Name and price per card.
     */
    async readVisibleProducts(): Promise<ProductListing[]> {
        const rows = await this.page
            .locator('a[data-test^="product-"]')
            .evaluateAll((nodes) =>
                nodes.map((node) => ({
                    name:
                        node
                            .querySelector('[data-test="product-name"]')
                            ?.textContent?.trim() ?? '',
                    priceText:
                        node
                            .querySelector('[data-test="product-price"]')
                            ?.textContent?.trim() ?? '',
                }))
            );
        return rows.map((row) => ({
            name: row.name,
            price: parsePrice(row.priceText),
        }));
    }

    /**
     * Runs a catalogue action and waits for its request and rendered result.
     *
     * Inspected on the live app: the UI sends QUERY /products and
     * QUERY /products/search. The response is a synchronization target; specs
     * independently assert search, sort and category behaviour. Identical
     * results are a valid completed action.
     */
    private async _applyAndWait(
        actionFn: () => Promise<unknown>,
        {
            endpoint = ApiEndpoints.PRODUCTS,
            completion,
        }: {
            endpoint?: ApiEndpoints;
            completion?: string;
        } = {}
    ): Promise<ProductListBody['data']> {
        const apiOrigin = new URL(appConfig.apiUrl).origin;

        const [response] = await Promise.all([
            this.page.waitForResponse((response) => {
                const url = new URL(response.url());
                return (
                    url.origin === apiOrigin &&
                    url.pathname === endpoint &&
                    response.request().method() === 'QUERY'
                );
            }),
            actionFn(),
        ]);

        expect(
            response.ok(),
            `${endpoint} returned HTTP ${response.status()}`
        ).toBeTruthy();

        // The UI reads this shape; the guard makes a contract change fail here.
        const body = (await response.json()) as ProductListBody;
        if (!Array.isArray(body.data)) {
            throw new Error(`${endpoint}: expected a product list`);
        }

        await expect(this.productNames).toHaveText(
            body.data.map((product) => product.name)
        );
        if (body.data.length === 0) {
            await expect(this.noResults).toBeVisible();
        } else {
            if (completion) {
                await expect(this.page.getByTestId(completion)).toBeVisible();
            }
            // Any first card is enough for a grid-readiness check.
            await expect(this.productNames.first()).toBeVisible();
        }
        return body.data;
    }
}
