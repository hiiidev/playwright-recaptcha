import type { Frame, Page, Response } from 'playwright';
import { RecaptchaSolveError, RecaptchaTimeoutError } from '../errors.js';

export interface RecaptchaV3Options {
  /** Values up to 1000 are seconds, larger values are milliseconds. Defaults to 30 seconds. */
  timeout?: number;
}

export class RecaptchaV3Solver {
  private page: Page;
  private defaultTimeout: number;
  // Replacing the cache invalidates response bodies still being read.
  private cache: { result?: string | RecaptchaSolveError } | null;
  private pending?: (result: string | Error) => void;

  constructor(page: Page, options: RecaptchaV3Options = {}) {
    this.page = page;
    this.defaultTimeout = options.timeout ?? 30;
    this.cache = page.isClosed() ? null : {};
    if (!this.cache) return;

    this.page.on('close', this.handleClose);
    this.page.on('framenavigated', this.handleNavigation);
    this.page.on('response', this.handleResponse);
  }

  public close(): void {
    this.cache = null;
    this.pending?.(new RecaptchaSolveError('The page or solver has been closed.'));
    this.page.off('close', this.handleClose);
    this.page.off('framenavigated', this.handleNavigation);
    this.page.off('response', this.handleResponse);
  }

  public async [Symbol.asyncDispose](): Promise<void> {
    this.close();
  }

  private handleClose = () => this.close();

  private handleNavigation = (frame: Frame) => {
    if (frame === this.page.mainFrame()) this.cache = {};
  };

  private handleResponse = async (response: Response): Promise<void> => {
    const cache = this.cache;
    if (!cache || !/\/recaptcha\/(api2|enterprise)\/reload/.test(response.url())) return;

    let result: string | RecaptchaSolveError | undefined;
    if (!response.ok()) {
      result = new RecaptchaSolveError(`Verification returned HTTP ${response.status()}.`);
    } else {
      try {
        const text = await response.text();
        result = /"rresp","(.*?)"/.exec(text)?.[1];
      } catch (cause) {
        result = new RecaptchaSolveError('Verification response failed.', { cause });
      }
    }
    if (cache !== this.cache || !result) return;
    if (this.pending) this.pending(result);
    else cache.result = result;
  };

  /**
   * Wait for the reCAPTCHA v3 to be solved and return the `g-recaptcha-response` token.
   *
   * @param timeout Maximum wait in seconds (milliseconds above 1000). Defaults to the constructor timeout.
   * @returns The `g-recaptcha-response` token.
   * @throws RecaptchaTimeoutError If the solve timeout has been exceeded.
   * @throws RecaptchaSolveError If the page or solver has been closed.
   */
  public async solveRecaptcha(timeout = this.defaultTimeout): Promise<string> {
    if (!this.cache) throw new RecaptchaSolveError('The page or solver has been closed.');
    if (!Number.isFinite(timeout) || (timeout <= 0 && !this.cache.result)) {
      this.cache = {};
      throw new RecaptchaTimeoutError();
    }
    if (this.cache.result) {
      const { result } = this.cache;
      this.cache = {};
      if (result instanceof Error) throw result;
      return result;
    }

    const timeoutMs = timeout <= 1000 ? timeout * 1000 : timeout;
    return new Promise<string>((resolve, reject) => {
      const finish = (result: string | Error) => {
        clearTimeout(timer);
        this.pending = undefined;
        if (this.cache) this.cache = {};
        if (result instanceof Error) reject(result);
        else resolve(result);
      };
      const timer = setTimeout(() => finish(new RecaptchaTimeoutError()), timeoutMs);
      this.pending = finish;
    });
  }
}
