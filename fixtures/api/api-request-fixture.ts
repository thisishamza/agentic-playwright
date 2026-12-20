import { test as base } from '@playwright/test';
import { appConfig } from '../../config/app';
import { loadUserAccessToken } from '../../helpers/app/accessToken';
import { apiRequest as apiRequestOriginal } from './plain-function';
import type { ApiRequestFn } from './api-types';

/** Fixtures the API layer adds to a test. */
export type ApiFixtures = {
    /** Typed HTTP call. Responses are validated in the spec, never cast. */
    apiRequest: ApiRequestFn;
};

/** Worker-scoped fixtures: the token loads once per worker process. */
export type ApiWorkerFixtures = {
    accessTokenLoaded: void;
};

export const test = base.extend<ApiFixtures, ApiWorkerFixtures>({
    accessTokenLoaded: [
        async ({}, use): Promise<void> => {
            loadUserAccessToken();
            await use();
        },
        { scope: 'worker', auto: true },
    ],

    apiRequest: async ({ request }, use): Promise<void> => {
        const apiRequestFn: ApiRequestFn = async (params) =>
            apiRequestOriginal({
                request,
                baseUrl: appConfig.apiUrl,
                ...params,
            });

        await use(apiRequestFn);
    },
});
