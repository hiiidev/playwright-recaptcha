/// <reference lib="es2022.error" preserve="true" />

export class RecaptchaError extends Error {
  constructor(message = 'A reCAPTCHA error occurred.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'RecaptchaError';
  }
}

export class CapSolverError extends RecaptchaError {
  constructor(message = 'The CapSolver API returned an error.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'CapSolverError';
  }
}

export class RecaptchaNotFoundError extends RecaptchaError {
  constructor(message = 'The reCAPTCHA was not found.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'RecaptchaNotFoundError';
  }
}

export class RecaptchaSolveError extends RecaptchaError {
  constructor(message = 'The reCAPTCHA could not be solved.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'RecaptchaSolveError';
  }
}

export class RecaptchaRateLimitError extends RecaptchaSolveError {
  constructor(message = 'The reCAPTCHA rate limit has been exceeded.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'RecaptchaRateLimitError';
  }
}

export class RecaptchaConnectionError extends RecaptchaSolveError {
  constructor(message = 'Could not connect to the reCAPTCHA service.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'RecaptchaConnectionError';
  }
}

export class RecaptchaTimeoutError extends RecaptchaSolveError {
  constructor(message = 'The reCAPTCHA solve timeout has been exceeded.', options?: ErrorOptions) {
    super(message, options);
    this.name = 'RecaptchaTimeoutError';
  }
}
