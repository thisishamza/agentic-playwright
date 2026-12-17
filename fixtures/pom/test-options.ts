import { test as pageObjectFixture } from './page-object-fixture';

/**
 * The single test entry point. Specs import `test` and `expect` from here,
 * never from `@playwright/test`.
 *
 * Fixture sets are merged here as they are added: today the page-object
 * fixtures. A request fixture would be merged in the same way, so specs keep
 * one import path.
 */
export const test = pageObjectFixture;

export { expect } from '@playwright/test';
