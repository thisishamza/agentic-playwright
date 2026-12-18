import { Messages } from '../../../enums/app/app';
import { expect, test } from '../../../fixtures/pom/test-options';

test.describe('Product discovery — search, sort, filter', () => {
    test(
        'search returns products whose name contains the query',
        { tag: '@smoke' },
        async ({ homePage }) => {
            await homePage.open();
            await homePage.search('hammer');

            const results = await homePage.readVisibleProducts();
            expect(results.length).toBeGreaterThan(0);
            for (const { name } of results) {
                expect(name.toLowerCase()).toContain('hammer');
            }
        }
    );

    test(
        'search for a non-matching term surfaces the empty-state message',
        { tag: '@regression' },
        async ({ homePage }) => {
            await homePage.open();
            await homePage.search('zzznotarealproduct');

            await expect(homePage.noResults).toBeVisible();
            await expect(homePage.noResults).toHaveText(
                new RegExp(Messages.NO_PRODUCTS_FOUND, 'i')
            );
            await expect(homePage.productNames).toHaveCount(0);
        }
    );

    test(
        'sort by Price (Low - High) orders products with non-decreasing prices',
        { tag: '@regression' },
        async ({ homePage }) => {
            await homePage.open();
            await homePage.sortBy('price,asc');

            const results = await homePage.readVisibleProducts();
            expect(results.length).toBeGreaterThan(1);

            for (let i = 1; i < results.length; i++) {
                expect(results[i].price).toBeGreaterThanOrEqual(
                    results[i - 1].price
                );
            }
        }
    );

    test(
        'Pliers filter renders products from that category and excludes Hammer',
        { tag: '@regression' },
        async ({ homePage }) => {
            await homePage.open();
            const products = await homePage.filterByCategory('Pliers');

            await expect(homePage.categoryCheckbox('Pliers')).toBeChecked();
            await expect(
                homePage.productCardTitle('Combination Pliers')
            ).toBeVisible();
            await expect(homePage.productCardTitle('Hammer')).toHaveCount(0);
            expect(products.length).toBeGreaterThan(0);
            for (const product of products) {
                expect(
                    product.category.name,
                    `Category of ${product.name}`
                ).toBe('Pliers');
            }
        }
    );
});
