'use strict';

var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/errors.ts
var RecaptchaError = class extends Error {
  constructor(message = "A reCAPTCHA error occurred.", options) {
    super(message, options);
    this.name = "RecaptchaError";
  }
};
var CapSolverError = class extends RecaptchaError {
  constructor(message = "The CapSolver API returned an error.", options) {
    super(message, options);
    this.name = "CapSolverError";
  }
};
var RecaptchaNotFoundError = class extends RecaptchaError {
  constructor(message = "The reCAPTCHA was not found.", options) {
    super(message, options);
    this.name = "RecaptchaNotFoundError";
  }
};
var RecaptchaSolveError = class extends RecaptchaError {
  constructor(message = "The reCAPTCHA could not be solved.", options) {
    super(message, options);
    this.name = "RecaptchaSolveError";
  }
};
var RecaptchaRateLimitError = class extends RecaptchaSolveError {
  constructor(message = "The reCAPTCHA rate limit has been exceeded.", options) {
    super(message, options);
    this.name = "RecaptchaRateLimitError";
  }
};
var RecaptchaConnectionError = class extends RecaptchaSolveError {
  constructor(message = "Could not connect to the reCAPTCHA service.", options) {
    super(message, options);
    this.name = "RecaptchaConnectionError";
  }
};
var RecaptchaTimeoutError = class extends RecaptchaSolveError {
  constructor(message = "The reCAPTCHA solve timeout has been exceeded.", options) {
    super(message, options);
    this.name = "RecaptchaTimeoutError";
  }
};
Object.defineProperty(module.exports, 'default', { value: module.exports });

exports.CapSolverError = CapSolverError;
exports.RecaptchaConnectionError = RecaptchaConnectionError;
exports.RecaptchaError = RecaptchaError;
exports.RecaptchaNotFoundError = RecaptchaNotFoundError;
exports.RecaptchaRateLimitError = RecaptchaRateLimitError;
exports.RecaptchaSolveError = RecaptchaSolveError;
exports.RecaptchaTimeoutError = RecaptchaTimeoutError;
exports.__export = __export;
