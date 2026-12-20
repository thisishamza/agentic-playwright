import { z } from 'zod';

/**
 * Rejected login, captured from the live API:
 * `{ "error": "Unauthorized" }` for wrong credentials, and
 * `{ "error": "Invalid login request" }` for a body without credentials.
 */
export const ErrorResponseSchema = z.strictObject({
    error: z.string().min(1),
});

export type ErrorResponse = z.output<typeof ErrorResponseSchema>;

/**
 * Rejection from a request without a valid bearer token, captured from the
 * live API: `{ "message": "Unauthorized" }`.
 */
export const UnauthorizedMessageSchema = z.strictObject({
    message: z.string().min(1),
});

export type UnauthorizedMessage = z.output<typeof UnauthorizedMessageSchema>;
