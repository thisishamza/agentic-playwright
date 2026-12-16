/**
 * Application constants. Add repeated string values here instead of inline
 * literals, so a wording or route change is one edit.
 *
 * @example
 * ```ts
 * import { Messages } from '../../enums/app/app';
 * await expect(page.getByTestId('login-error')).toContainText(Messages.INVALID_CREDENTIALS);
 * ```
 */

/** UI messages, each verified against the live demo app. */
export enum Messages {
    EMAIL_REQUIRED = 'Email is required',
    PASSWORD_REQUIRED = 'Password is required',
    EMAIL_FORMAT_INVALID = 'Email format is invalid',
    INVALID_CREDENTIALS = 'Invalid email or password',
    NO_PRODUCTS_FOUND = 'No products found',
}

/** Error text returned by the API, captured from the live service. */
export enum ApiErrors {
    UNAUTHORIZED = 'Unauthorized',
    INVALID_LOGIN_REQUEST = 'Invalid login request',
}

/** UI route paths. */
export enum AppRoutes {
    HOME = '/',
    LOGIN = '/auth/login',
    ACCOUNT = '/account',
    CHECKOUT = '/checkout',
    PRODUCT = '/product',
}

/** Backend endpoint paths. */
export enum ApiEndpoints {
    PRODUCTS = '/products',
    PRODUCT_SEARCH = '/products/search',
    CARTS = '/carts',
    LOGIN = '/users/login',
    CURRENT_USER = '/users/me',
}

/** Files written by the setup projects, relative to the repo root. */
export enum StorageStatePaths {
    APP = '.auth/app/appStorageState.json',
    API_ACCESS_TOKEN = '.auth/app/apiAccessToken.json',
}
