import tseslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import prettierPlugin from 'eslint-plugin-prettier';
import playwright from 'eslint-plugin-playwright';

/**
 * Prettier configuration for consistent code formatting.
 * Keep this equal to .prettierrc.
 */
const prettierConfig = {
    semi: true,
    tabWidth: 4,
    useTabs: false,
    printWidth: 80,
    singleQuote: true,
    trailingComma: 'es5',
    bracketSpacing: true,
    arrowParens: 'always',
    proseWrap: 'preserve',
};

const tsRecommendedRules = tseslint.configs?.recommended?.rules ?? {};

const playwrightRecommendedRules =
    playwright.configs?.['flat/recommended']?.rules ?? {};

/**
 * ESLint flat configuration for the Toolshop suite.
 * TypeScript, Prettier and Playwright plugins enforce the rules in AGENTS.md.
 */
const config = [
    {
        ignores: [
            'node_modules',
            'dist',
            'playwright-report',
            'test-results',
            '.agents',
        ],
    },
    {
        files: ['**/*.ts', '**/*.tsx'],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                ecmaVersion: 2020,
                sourceType: 'module',
                project: ['./tsconfig.json'],
                tsconfigRootDir: import.meta.dirname,
            },
        },
        plugins: {
            '@typescript-eslint': tseslint,
            prettier: prettierPlugin,
            playwright,
        },
        rules: {
            ...tsRecommendedRules,
            ...playwrightRecommendedRules,

            // Prettier integration
            'prettier/prettier': ['error', prettierConfig],

            // TypeScript strict rules
            '@typescript-eslint/explicit-function-return-type': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
            ],
            '@typescript-eslint/no-inferrable-types': 'error',
            '@typescript-eslint/no-empty-function': 'error',
            '@typescript-eslint/no-floating-promises': 'error',

            // General rules
            'no-console': 'error',
            'prefer-const': 'error',

            // Playwright rules
            'playwright/missing-playwright-await': 'error',
            'playwright/no-page-pause': 'error',
            'playwright/no-useless-await': 'error',
            'playwright/no-wait-for-timeout': 'error',
            'playwright/prefer-web-first-assertions': 'error',
            'playwright/no-useless-not': 'error',
            'playwright/prefer-to-be': 'error',
            'playwright/prefer-to-have-length': 'error',
            'playwright/require-top-level-describe': 'error',
            'playwright/expect-expect': 'error',
            'playwright/no-eval': 'error',
            'playwright/valid-expect': 'error',
            'playwright/no-focused-test': 'error',
            'playwright/no-standalone-expect': 'error',
            'playwright/prefer-lowercase-title': [
                'warn',
                {
                    ignore: ['test.describe'],
                    // Titles that start with a product or category name.
                    allowedPrefixes: ['Combination', 'Pliers'],
                },
            ],
            // OFF, deliberately: a skip is the sanctioned pattern for a known
            // product problem; see AGENTS.md.
            'playwright/no-skipped-test': 'off',
            // OFF, deliberately: cart rows are enumerated by index because the
            // row list is the value under test, not a product selector.
            'playwright/no-nth-methods': 'off',
            // OFF, deliberately: the Toolshop UI has no data-test hook for the
            // cart remove control, the cart table row, or the app-cart shell.
            // Each CSS fallback in pages/ carries a comment that explains it.
            'playwright/no-raw-locators': 'off',
        },
    },
    {
        // A setup file is one ordered step, not a suite; a describe adds nothing.
        files: ['**/*.setup.ts'],
        rules: {
            'playwright/require-top-level-describe': 'off',
        },
    },
];

export default config;
