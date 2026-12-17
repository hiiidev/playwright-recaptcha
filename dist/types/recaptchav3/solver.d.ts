import type { Page } from 'playwright';
export interface RecaptchaV3Options {
    /** Maximum wait in milliseconds. Defaults to 30,000. */
    timeout?: number;
}
export declare class RecaptchaV3Solver {
    private page;
    private defaultTimeoutMs;
    private cache;
    private pending?;
    constructor(page: Page, options?: RecaptchaV3Options);
    close(): void;
    [Symbol.asyncDispose](): Promise<void>;
    private handleClose;
    private handleNavigation;
    private handleResponse;
    /**
     * Wait for the reCAPTCHA v3 to be solved and return the `g-recaptcha-response` token.
     *
     * @param timeout Maximum wait in milliseconds. Defaults to the constructor timeout.
     * @returns The `g-recaptcha-response` token.
     * @throws RecaptchaTimeoutError If the solve timeout has been exceeded.
     * @throws RecaptchaSolveError If the page or solver has been closed.
     */
    solveRecaptcha(timeout?: number): Promise<string>;
}
