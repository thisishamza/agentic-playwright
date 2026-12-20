import { mergeTests } from '@playwright/test';
import { test as apiRequestFixture } from '../api/api-request-fixture';
import { test as pageObjectFixture } from './page-object-fixture';

/**
 * The single test entry point. Specs import `test` and `expect` from here,
 * never from `@playwright/test`.
 *
 * Fixture sets are merged here as they are added: today the page-object
 * fixtures and the API request fixture. A helper-fixture file would be merged
 * in the same way, so specs keep one import path.
 */
export const test = mergeTests(pageObjectFixture, apiRequestFixture);

export { expect, request } from '@playwright/test';
