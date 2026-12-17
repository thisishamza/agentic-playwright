import { ApiErrors, Messages } from '../../../enums/app/app';

/**
 * Which feedback locator carries the expected error:
 * - `email-required`, `password-required`, `email-format`: client-side validation
 * - `invalid-credentials`: server-side rejection (wrong password OR unknown user)
 */
export type LoginErrorKind =
    | 'email-required'
    | 'password-required'
    | 'email-format'
    | 'invalid-credentials';

/** One rejected sign-in attempt. */
export type InvalidLoginAttempt = {
    description: string;
    email: string;
    password: string;
    expectedError: LoginErrorKind;
    expectedMessage: Messages;
};

/** Invalid sign-in cases, each rendered as its own report row. */
export const INVALID_LOGIN_ATTEMPTS = [
    {
        description: 'empty email',
        email: '',
        password: 'welcome01',
        expectedError: 'email-required',
        expectedMessage: Messages.EMAIL_REQUIRED,
    },
    {
        description: 'empty password',
        email: 'customer@practicesoftwaretesting.com',
        password: '',
        expectedError: 'password-required',
        expectedMessage: Messages.PASSWORD_REQUIRED,
    },
    {
        description: 'malformed email format',
        email: 'not-an-email',
        password: 'welcome01',
        expectedError: 'email-format',
        expectedMessage: Messages.EMAIL_FORMAT_INVALID,
    },
    {
        description: 'wrong password for existing customer',
        email: 'customer@practicesoftwaretesting.com',
        password: 'definitely-not-my-password',
        expectedError: 'invalid-credentials',
        expectedMessage: Messages.INVALID_CREDENTIALS,
    },
    {
        description: 'unknown user with valid email format',
        email: 'nobody-9f3c1a-9999@example.com',
        password: 'welcome01',
        expectedError: 'invalid-credentials',
        expectedMessage: Messages.INVALID_CREDENTIALS,
    },
] as const satisfies readonly InvalidLoginAttempt[];

/** One credential pair the API must reject with 401. */
export type RejectedLoginCredentials = {
    description: string;
    email: string;
    password: string;
    expectedError: ApiErrors;
};

/** Credential pairs the login endpoint rejects, each its own API test row. */
export const REJECTED_LOGIN_CREDENTIALS = [
    {
        description: 'wrong password for existing customer',
        email: 'customer@practicesoftwaretesting.com',
        password: 'definitely-not-my-password',
        expectedError: ApiErrors.UNAUTHORIZED,
    },
    {
        description: 'unknown user with valid email format',
        email: 'nobody-9f3c1a-9999@example.com',
        password: 'welcome01',
        expectedError: ApiErrors.UNAUTHORIZED,
    },
] as const satisfies readonly RejectedLoginCredentials[];
