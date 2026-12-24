/// <reference lib="es2022.error" preserve="true" />
export declare class RecaptchaError extends Error {
    constructor(message?: string, options?: ErrorOptions);
}
export declare class CapSolverError extends RecaptchaError {
    constructor(message?: string, options?: ErrorOptions);
}
export declare class RecaptchaNotFoundError extends RecaptchaError {
    constructor(message?: string, options?: ErrorOptions);
}
export declare class RecaptchaSolveError extends RecaptchaError {
    constructor(message?: string, options?: ErrorOptions);
}
export declare class RecaptchaRateLimitError extends RecaptchaSolveError {
    constructor(message?: string, options?: ErrorOptions);
}
export declare class RecaptchaConnectionError extends RecaptchaSolveError {
    constructor(message?: string, options?: ErrorOptions);
}
export declare class RecaptchaTimeoutError extends RecaptchaSolveError {
    constructor(message?: string, options?: ErrorOptions);
}
