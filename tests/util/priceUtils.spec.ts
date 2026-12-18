import { expect, test } from '../../fixtures/pom/test-options';
import { parsePrice } from '../../helpers/util/priceUtils';
import { INVALID_PRICE_TEXTS } from '../../test-data/static/util/invalid-values';

test.describe('Displayed price parsing', () => {
    test(
        'accepts Toolshop USD prices, including zero and thousands',
        { tag: '@regression' },
        () => {
            const cases: ReadonlyArray<readonly [string, number]> = [
                ['$12.34', 12.34],
                ['12.34', 12.34],
                ['$1,234.56', 1234.56],
                [' $0.00 ', 0],
            ];
            for (const [text, expected] of cases) {
                expect(
                    parsePrice(text),
                    `Parsing ${JSON.stringify(text)}`
                ).toBe(expected);
            }
        }
    );

    test(
        'rejects missing or malformed prices instead of treating them as zero',
        { tag: '@regression' },
        () => {
            for (const text of INVALID_PRICE_TEXTS) {
                expect(
                    () => parsePrice(text),
                    `Rejecting ${JSON.stringify(text)}`
                ).toThrow(/cannot parse/);
            }
        }
    );
});
