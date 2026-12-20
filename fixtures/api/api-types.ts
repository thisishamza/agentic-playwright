import type { APIRequestContext } from '@playwright/test';

/** HTTP methods the typed API layer supports. */
export type ApiRequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** One API call. */
export type ApiRequestParams = {
    method: ApiRequestMethod;
    /** Endpoint path from `enums/app/app.ts`, for example `/users/login`. */
    url: string;
    /** Base URL; defaults to `appConfig.apiUrl` in the fixture. */
    baseUrl?: string;
    /** JSON body, or `null` for no body. */
    body?: unknown;
    /** Extra headers. A bearer token is added automatically when present. */
    headers?: Record<string, string>;
    /** Send the stored access token as a bearer token. Defaults to true. */
    auth?: boolean;
};

/** JSON response. `body` stays `unknown`: validate it with a Zod schema. */
export type ApiRequestResponse = {
    status: number;
    body: unknown;
    headers: Record<string, string>;
};

/** The function the `apiRequest` fixture injects into a test. */
export type ApiRequestFn = (
    params: ApiRequestParams
) => Promise<ApiRequestResponse>;

/** Raw request layer input: needs the Playwright request context. */
export type ApiPlainRequestParams = ApiRequestParams & {
    request: APIRequestContext;
};
