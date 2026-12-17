'use strict';

var chunkR5ZZQED2_cjs = require('./chunk-R5ZZQED2.cjs');

// src/recaptchav3/index.ts
var recaptchav3_exports = {};
chunkR5ZZQED2_cjs.__export(recaptchav3_exports, {
  AsyncSolver: () => RecaptchaV3Solver,
  RecaptchaV3Solver: () => RecaptchaV3Solver,
  Solver: () => RecaptchaV3Solver
});

// src/recaptchav3/solver.ts
var RecaptchaV3Solver = class {
  page;
  defaultTimeout;
  // Replacing the cache invalidates response bodies still being read.
  cache;
  pending;
  constructor(page, options = {}) {
    this.page = page;
    this.defaultTimeout = options.timeout ?? 30;
    this.cache = page.isClosed() ? null : {};
    if (!this.cache) return;
    this.page.on("close", this.handleClose);
    this.page.on("framenavigated", this.handleNavigation);
    this.page.on("response", this.handleResponse);
  }
  close() {
    this.cache = null;
    this.pending?.(new chunkR5ZZQED2_cjs.RecaptchaSolveError("The page or solver has been closed."));
    this.page.off("close", this.handleClose);
    this.page.off("framenavigated", this.handleNavigation);
    this.page.off("response", this.handleResponse);
  }
  async [Symbol.asyncDispose]() {
    this.close();
  }
  handleClose = () => this.close();
  handleNavigation = (frame) => {
    if (frame === this.page.mainFrame()) this.cache = {};
  };
  handleResponse = async (response) => {
    const cache = this.cache;
    if (!cache || !/\/recaptcha\/(api2|enterprise)\/reload/.test(response.url())) return;
    let result;
    if (!response.ok()) {
      result = new chunkR5ZZQED2_cjs.RecaptchaSolveError(`Verification returned HTTP ${response.status()}.`);
    } else {
      try {
        const text = await response.text();
        result = /"rresp","(.*?)"/.exec(text)?.[1];
      } catch (cause) {
        result = new chunkR5ZZQED2_cjs.RecaptchaSolveError("Verification response failed.", { cause });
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
  async solveRecaptcha(timeout = this.defaultTimeout) {
    if (!this.cache) throw new chunkR5ZZQED2_cjs.RecaptchaSolveError("The page or solver has been closed.");
    if (!Number.isFinite(timeout) || timeout <= 0 && !this.cache.result) {
      this.cache = {};
      throw new chunkR5ZZQED2_cjs.RecaptchaTimeoutError();
    }
    if (this.cache.result) {
      const { result } = this.cache;
      this.cache = {};
      if (result instanceof Error) throw result;
      return result;
    }
    const timeoutMs = timeout <= 1e3 ? timeout * 1e3 : timeout;
    return new Promise((resolve, reject) => {
      const finish = (result) => {
        clearTimeout(timer);
        this.pending = void 0;
        if (this.cache) this.cache = {};
        if (result instanceof Error) reject(result);
        else resolve(result);
      };
      const timer = setTimeout(() => finish(new chunkR5ZZQED2_cjs.RecaptchaTimeoutError()), timeoutMs);
      this.pending = finish;
    });
  }
};
Object.defineProperty(module.exports, 'default', { value: module.exports });

exports.RecaptchaV3Solver = RecaptchaV3Solver;
exports.recaptchav3_exports = recaptchav3_exports;
