import { z } from 'zod';

/**
 * Successful login response from `POST /users/login`, captured from the live
 * API: `{ access_token, token_type, expires_in }`.
 * Strict on purpose: an added or renamed field fails here, not mid-test.
 */
export const LoginResponseSchema = z.strictObject({
    access_token: z.string().min(1),
    token_type: z.literal('bearer'),
    expires_in: z.number().int().positive(),
});

export type LoginResponse = z.output<typeof LoginResponseSchema>;
