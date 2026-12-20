import { appConfig } from '../../config/app';
import { ApiEndpoints } from '../../enums/app/app';
import { expect, test as setup } from '../../fixtures/pom/test-options';
import { LoginResponseSchema } from '../../fixtures/api/schemas/app/loginSchema';
import { saveAccessToken } from '../../helpers/app/accessToken';

/**
 * Mints the API access token over HTTP, without a browser, and saves it for
 * the `api` project. The token expires after five minutes; the `api` project
 * depends on this project, so every API run starts with a fresh one.
 */
setup('authenticate over the API', async ({ apiRequest }) => {
    const { status, body } = await apiRequest({
        method: 'POST',
        url: ApiEndpoints.LOGIN,
        body: { email: appConfig.email, password: appConfig.password },
        auth: false,
    });

    expect(status, 'Login endpoint must accept the demo customer').toBe(200);
    const login = LoginResponseSchema.parse(body);

    saveAccessToken(login.access_token);
});
