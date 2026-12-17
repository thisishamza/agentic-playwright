/**
 * Price text that must be rejected: missing, empty, or malformed. A parser
 * that returned 0 or NaN for these would hide a rendering error.
 */
export const INVALID_PRICE_TEXTS = [
    null,
    undefined,
    '',
    ' ',
    '$',
    'abc',
    '$12abc34',
    '$1,23.45',
    '12,34',
    '-1.00',
] as const;
