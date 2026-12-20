import type { APIRequestContext } from '@playwright/test';
import { appConfig } from '../../../config/app';
import { ApiEndpoints, ApiErrors } from '../../../enums/app/app';
import { expect, test } from '../../../fixtures/pom/test-options';
import { LoginResponseSchema } from '../../../fixtures/api/schemas/app/loginSchema';
import { UserResponseSchema } from '../../../fixtures/api/schemas/app/userSchema';
import {
    ErrorResponseSchema,
    UnauthorizedMessageSchema,
} from '../../../fixtures/api/schemas/util/errorResponseSchema';
import { REJECTED_LOGIN_CREDENTIALS } from '../../../test-data/static/app/invalidCredentials';

/**
 * Login contract checks against the live demo API.
 * The token comes from the `setup-api` project, loaded as
 * `process.env.ACCESS_TOKEN` by the API fixture.
 */
test.describe('api/login', () => {
    test(
        'returns 200 and a bearer token for valid credentials',
        { tag: '@api' },
        async ({ apiRequest }) => {
            const { status, body } = await apiRequest({
                method: 'POST',
                url: ApiEndpoints.LOGIN,
                body: {
                    email: appConfig.email,
                    password: appConfig.password,
                },
                auth: false,
            });

            expect(status).toBe(200);
            const login = LoginResponseSchema.parse(body);
            expect(login.access_token).not.toBe('');
            expect(login.expires_in).toBeGreaterThan(0);
        }
    );

    for (const {
        description,
        email,
        password,
        expectedError,
    } of REJECTED_LOGIN_CREDENTIALS) {
        test(
            `returns 401 for ${description}`,
            { tag: '@api' },
            async ({ apiRequest }) => {
                const { status, body } = await apiRequest({
                    method: 'POST',
                    url: ApiEndpoints.LOGIN,
                    body: { email, password },
                    auth: false,
                });

                expect(status).toBe(401);
                const error = ErrorResponseSchema.parse(body);
                expect(error.error).toBe(expectedError);
            }
        );
    }

    test(
        'returns 401 for a body without credentials',
        { tag: '@api' },
        async ({ apiRequest }) => {
            const { status, body } = await apiRequest({
                method: 'POST',
                url: ApiEndpoints.LOGIN,
                body: {},
                auth: false,
            });

            expect(status).toBe(401);
            const error = ErrorResponseSchema.parse(body);
            expect(error.error).toBe(ApiErrors.INVALID_LOGIN_REQUEST);
        }
    );

    test(
        'returns the current user for the minted token',
        { tag: '@api' },
        async ({ apiRequest }) => {
            const { status, body } = await apiRequest({
                method: 'GET',
                url: ApiEndpoints.CURRENT_USER,
            });

            expect(status).toBe(200);
            const user = UserResponseSchema.parse(body);
            expect(user.email).toBe(appConfig.email);
        }
    );

    test.describe('without a token', () => {
        // A fresh request context has no bearer token from the setup project.
        let anonymous: APIRequestContext;

        test.beforeAll(async ({ playwright }) => {
            anonymous = await playwright.request.newContext({
                baseURL: appConfig.apiUrl,
            });
        });

        test.afterAll(async () => {
            await anonymous.dispose();
        });

        test(
            'returns 401 and a message for the current-user endpoint',
            { tag: '@api' },
            async () => {
                const response = await anonymous.get(ApiEndpoints.CURRENT_USER);
                expect(response.status()).toBe(401);
                const message = UnauthorizedMessageSchema.parse(
                    await response.json()
                );
                expect(message.message).toBe(ApiErrors.UNAUTHORIZED);
            }
        );
    });
});
