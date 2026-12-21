# Changelog

## 1.1.1 - 2026-12-21

### Fixed

- The v2 solver clicks an available checkbox before waiting for its challenge frame, preventing slow frame loading from consuming the checkbox interaction window.
- A v2 verification response no longer completes the solver before the corresponding page interaction has finished.
- Audio answers are entered and submitted with keyboard events so reCAPTCHA works when its verification button is clipped by browser scaling.

## 1.1.0 - 2026-12-18

### Added

- All library error constructors accept an optional `cause` through `ErrorOptions`. Wrapped errors retain the original exception in `error.cause`.
- `convertMp3ToFlac()` and `transcribeWithGoogle()` accept an optional `AbortSignal` for cancellation.
- The package root and both solver entry points now support default imports.
- The repository includes a Camoucat example and offline tests for timeouts, cleanup and package exports.

### Changed

- The v2 solver now uses a single `fill()` call to replace the previous audio answer.
- `CapSolverError` now extends `RecaptchaError`. Check for `CapSolverError` first if you handle it separately.
- The v2 solver requires `attempts` to be a positive integer. When `wait` is enabled, `waitTimeout` must be finite and nonnegative.
- If a positive v2 frame timeout expires, the solver throws `RecaptchaTimeoutError`. A zero timeout still triggers a single check, which throws `RecaptchaNotFoundError` if no frames are present.
- The npm package now ships TypeScript declarations for all three entry points in place of the TypeScript source files.

### Removed

- Removed `humanTyping` and `typingDelay` from `RecaptchaV2Options`. Delete both options from existing configurations.

### Fixed

- If the v2 checkbox disappears between frame discovery and the click and no challenge is visible, the solver now throws `RecaptchaNotFoundError` instead of waiting indefinitely.
- After frame discovery, the v2 solver allows 30 seconds for the checkbox interaction and initial challenge. It throws `RecaptchaTimeoutError` if the page stops responding, even when a visibility check is still pending.
- The final wait for a v2 verification result has its own 30-second timeout. Neither timer changes the frame-only scope of `waitTimeout`.
- The v2 solver releases responses from its own download and service requests after reading them and preserves the cause of download failures.
- The v3 solver caches early results for the next `solveRecaptcha()` call. It clears the cache after use or when the main frame navigates.
- Both solvers stop waiting when the page or solver closes. A response body still being read when a call ends can no longer affect the next call.
- Both solvers now report HTTP errors during verification. The v2 solver also reports malformed responses from Google Speech and CapSolver.
- Error classes retain their identity across ES modules and CommonJS, so `instanceof` works across package entry points.

## 1.0.0 - 2026-10-06

### Added

- Initial release with Playwright support for reCAPTCHA v2 and v3, available as ES modules and CommonJS.
