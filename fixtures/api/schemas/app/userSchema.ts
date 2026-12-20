import { z } from 'zod';

/** Address block of the current-user response. */
const AddressSchema = z.strictObject({
    street: z.string(),
    house_number: z.string().nullable(),
    city: z.string(),
    state: z.string().nullable(),
    country: z.string(),
    postal_code: z.string().nullable(),
});

/**
 * Response from `GET /users/me` with a valid bearer token, captured from the
 * live API. Strict on purpose: every field is checked.
 */
export const UserResponseSchema = z.strictObject({
    id: z.string().min(1),
    provider: z.string().nullable(),
    first_name: z.string(),
    last_name: z.string(),
    phone: z.string().nullable(),
    dob: z.string(),
    email: z.email(),
    totp_enabled: z.boolean(),
    created_at: z.string(),
    address: AddressSchema,
});

export type UserResponse = z.output<typeof UserResponseSchema>;
