/**
 * Parse Toolshop's non-negative USD price text ("$12.34", "12.34",
 * "$1,234.56"). Reject missing or malformed text so a rendering error cannot
 * masquerade as $0. This is deliberately not a general-purpose currency parser.
 * @param {unknown} raw Price text as read from the DOM.
 * @returns {number} The parsed amount.
 */
export function parsePrice(raw: unknown): number {
    const text = String(raw ?? '').trim();
    if (!/^\$?\s*(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(text)) {
        throw new Error(`parsePrice: cannot parse "${String(raw)}"`);
    }
    const amount = Number(text.replace(/[$,\s]/g, ''));
    if (!Number.isFinite(amount)) {
        throw new Error(`parsePrice: cannot parse "${String(raw)}"`);
    }
    return amount;
}
