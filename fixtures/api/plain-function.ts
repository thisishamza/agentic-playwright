import { appConfig } from '../../config/app';
import type { ApiPlainRequestParams, ApiRequestResponse } from './api-types';

/**
 * Sends one HTTP request and returns the status, parsed body and headers.
 * It never throws on a 4xx or 5xx status: the spec asserts the status, so a
 * rejected request is a test result, not a broken fixture.
 * Used by the fixture layer, which supplies the Playwright request context.
 * @param {ApiPlainRequestParams} params Request details and the request context.
 * @returns {Promise<ApiRequestResponse>} Status, body and headers.
 */
export async function apiRequest({
    request,
    method,
    url,
    baseUrl = appConfig.apiUrl,
    body = null,
    headers = {},
    auth = true,
}: ApiPlainRequestParams): Promise<ApiRequestResponse> {
    const finalHeaders: Record<string, string> = {
        Accept: 'application/json',
        ...headers,
    };

    const token = process.env.ACCESS_TOKEN;
    if (auth && token && !finalHeaders.Authorization) {
        finalHeaders.Authorization = `Bearer ${token}`;
    }

    const response = await request.fetch(`${baseUrl}${url}`, {
        method,
        headers: finalHeaders,
        data: body ?? undefined,
        failOnStatusCode: false,
    });

    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
        try {
            parsed = JSON.parse(text);
        } catch {
            parsed = text;
        }
    }

    return {
        status: response.status(),
        body: parsed,
        headers: response.headers(),
    };
}
