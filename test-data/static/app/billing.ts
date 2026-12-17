/**
 * Billing address for the demo checkout. Fixed, not generated: the demo runs
 * an asynchronous postcode lookup, so a random address is not a safe input.
 */
export const BILLING_ADDRESS = {
    country: 'NL',
    postalCode: '1011AA',
    houseNumber: '42',
    street: 'Damrak',
    city: 'Amsterdam',
    state: 'Noord-Holland',
} as const;
