import { faker } from '@faker-js/faker';
import type { CreditCard } from '../../../pages/app/checkout.page';

/**
 * Keeps only ASCII letters and single spaces. Measured on the live app (v2.5):
 * a cardholder name with a period, such as a Faker title like `Mr. Haley`,
 * keeps the payment button disabled even when every other field is valid.
 */
const toAcceptedName = (value: string): string =>
    value
        .replace(/[^A-Za-z ]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

/**
 * Builds credit card details for the checkout journey. Only the fields that
 * do not have to pass the demo's fixed validation rules are generated: the
 * number, expiry and CVV stay valid test values, while the cardholder name is
 * new on every run.
 * @param {Partial<CreditCard>} overrides Fields to force.
 * @returns {CreditCard} Card details for the payment step.
 */
export const generateCreditCard = (
    overrides: Partial<CreditCard> = {}
): CreditCard => ({
    number: '1234-5678-9012-3456',
    expiration: '12/2030',
    cvv: '123',
    cardHolder: toAcceptedName(
        `${faker.person.firstName()} ${faker.person.lastName()}`
    ),
    ...overrides,
});
