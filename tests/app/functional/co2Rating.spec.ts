import { expect, test } from '../../../fixtures/pom/test-options';

// Product ULIDs regenerate across demo resets, so never pin a product ID.
// Resolve the product by exact name at runtime, like the checkout spec does.
const COMBINATION_PLIERS = 'Combination Pliers';

test.describe('CO2 emission rating', () => {
    test(
        'Combination Pliers displays active CO2 grade D',
        { tag: '@regression' },
        async ({ homePage, productPage }) => {
            await test.step('GIVEN the user opens the Combination Pliers product page', async () => {
                await homePage.open();
                await homePage.openProductByName(COMBINATION_PLIERS);
            });

            await test.step('THEN the CO2 rating scale is visible with five grades', async () => {
                await expect(productPage.co2RatingBadge).toBeVisible();
                await expect(productPage.co2RatingLetters).toHaveCount(5);
            });

            await test.step('AND the active grade is D', async () => {
                const grade = await productPage.readActiveCo2Grade();
                expect(grade).toBe('D');
            });
        }
    );
});
