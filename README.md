# recaptcha-playwright

A robust, modern Node.js / TypeScript library for solving and intercepting **Google reCAPTCHA v2 and v3** challenges using [Playwright](https://playwright.dev/).

Ported and enhanced from the popular Python library [Xewdy444/Playwright-reCAPTCHA](https://github.com/Xewdy444/Playwright-reCAPTCHA).

> [!IMPORTANT]
> **System Requirements**  
> - **Node.js**: The library requires Node.js 18 or later. Check the minimum Node.js version required by your Playwright release. This repository uses Playwright 1.63, which requires Node.js 20 or later.
> - **Playwright**: Version 1.33.0 or later is required for [`locator.or()`](https://playwright.dev/docs/api/class-locator#locator-or). Cancelling in-progress Playwright actions with [`AbortSignal`](https://playwright.dev/docs/release-notes#version-162) requires version 1.62 or later.
> - **Built-in audio transcription**: The library uses `ffmpeg` to convert MP3 audio to 16 kHz mono FLAC and uses the built-in Google Speech key by default. A custom `transcribeAudio` function receives the MP3 audio without conversion.

---

## FFmpeg installation

Built-in transcription requires FFmpeg with MP3 decoding and FLAC output support. Skip this section if you supply a custom `transcribeAudio` function.

| Platform | Installation command |
| :--- | :--- |
| **macOS** | `brew install ffmpeg` |
| **Debian / Ubuntu** | `sudo apt-get update && sudo apt-get install -y ffmpeg` |
| **CentOS / RHEL / Fedora** | `sudo yum install epel-release && sudo yum install -y ffmpeg` |
| **Alpine Linux (Docker)** | `apk add --no-cache ffmpeg` |
| **Windows** | `winget install Gyan.FFmpeg` or download from [ffmpeg.org](https://ffmpeg.org/download.html) |

Run `ffmpeg -version` inside the environment that runs Node.js. The library invokes only `ffmpeg`.

- If FFmpeg fails to start with a missing shared library such as `libFLAC.so.12`, install FFmpeg with its runtime dependencies in the final container image.
- If FFmpeg starts but conversion fails, check for a `flac` entry in both [`ffmpeg -hide_banner -encoders` and `ffmpeg -hide_banner -muxers`](https://ffmpeg.org/ffmpeg.html). If either entry is missing, use a build with FLAC support.

> 🐳 **Docker Users**: Add the following lines to your `Dockerfile`:
>
> **For Debian / Ubuntu based images (`node:20`, `node:22`, etc.):**
> ```dockerfile
> RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg \
>  && rm -rf /var/lib/apt/lists/*
> ```
>
> **For Alpine based images (`node:alpine`):**
> ```dockerfile
> RUN apk add --no-cache ffmpeg
> ```

---

## Installation

```bash
# Using npm
npm install recaptcha-playwright

# Using pnpm
pnpm add recaptcha-playwright

# Using yarn
yarn add recaptcha-playwright
```

---

## Upgrading from 1.0.0 to 1.1.0

Review these changes before upgrading.

- Remove the `humanTyping` and `typingDelay` options. (1.1.0 switched to `fill()`; 1.1.1+ clears the input with `fill('')`, types with `type()`, and submits with `Enter`.)
- `CapSolverError` now extends `RecaptchaError`. Check for the more specific class first.
- The v2 solver reports a missing checkbox and challenge with `RecaptchaNotFoundError`. The checkbox interaction and the final result each have a separate 30-second timeout. See [Timeouts and retries](#timeouts-and-retries).

TypeScript projects need Node.js types. Install `@types/node` as a development dependency and include `"node"` in `compilerOptions.types` if your project lists types explicitly.

## Features

- **reCAPTCHA v2 Solver**:
  - **Audio Challenge**: Automatically downloads MP3 audio, converts it via `ffmpeg`, and transcribes text using Google Speech Recognition.
  - **Image Challenge (CapSolver)**: Full integration with CapSolver API for 3x3 and 4x4 image classification with dynamic tile reloading support.
  - **Direct Checkbox Pass**: Intercepts the response immediately if clicking the checkbox passes without a challenge.
- **reCAPTCHA v3 Interceptor**:
  - Hooks into browser network requests (`/recaptcha/api2/reload` and `/enterprise/reload`) to intercept the valid `g-recaptcha-response` token.
  - Automatically captures high-trust tokens on target pages.
- **Proxy & Stealth Ready**: Compatible with residential/datacenter proxies and custom Playwright browser contexts.
- **Multilingual Support**: Supports 17 locales out-of-the-box (English, Russian, Simplified Chinese, Traditional Chinese, Spanish, French, German, Dutch, Italian, Brazilian Portuguese, European Portuguese, Japanese, Korean, Vietnamese, Polish, Turkish, Arabic).
- **TypeScript First**: Full typing support, ESM & CJS exports, and `await using` (Disposable) support.

---

## Usage Examples

### 1. reCAPTCHA v2 (Audio Challenge)

The solver clears the input with [`locator.fill('')`](https://playwright.dev/docs/api/class-locator#locator-fill), enters the answer with [`locator.type()`](https://playwright.dev/docs/api/class-locator#locator-type), and submits it by pressing `Enter`.

```javascript
import { chromium } from 'playwright';
import { recaptchav2 } from 'recaptcha-playwright';

const browser = await chromium.launch({ headless: false });
const page = await browser.newPage();

await page.goto('https://www.google.com/recaptcha/api2/demo');

const solver = new recaptchav2.Solver(page, { attempts: 5 });

try {
  // Solve reCAPTCHA v2
  const token = await solver.solveRecaptcha({ wait: true });
  console.log('Solved token:', token);

  // Submit form
  await page.locator('#recaptcha-demo-submit').click();
} finally {
  solver.close(); // Clean up response listeners
  await browser.close();
}
```

> **Tip**: With TypeScript 5.2+ or modern JavaScript, you can use `await using`:
> ```javascript
> {
>   await using solver = new recaptchav2.Solver(page);
>   const token = await solver.solveRecaptcha({ wait: true });
> }
> ```

---

### 2. reCAPTCHA v2 with Proxies & Chromium Configuration

When running scrapers or automation bots, you can launch Chromium with proxy support:

```javascript
import { chromium } from 'playwright';
import { recaptchav2 } from 'recaptcha-playwright';

const browser = await chromium.launch({
  headless: false,
  proxy: {
    server: 'http://proxy-host:port',
    username: 'proxy-username',
    password: 'proxy-password',
  },
});

const page = await browser.newPage();
const solver = new recaptchav2.Solver(page);

try {
  await page.goto('https://www.google.com/recaptcha/api2/demo');
  const token = await solver.solveRecaptcha({ wait: true });
  console.log('Solved token:', token);
} finally {
  solver.close();
  await browser.close();
}
```

---

### 3. reCAPTCHA v3 (Intercepting Token)

Always initialize the solver **before** navigating to the target page to ensure the initial reload request is intercepted:

```javascript
import { chromium } from 'playwright';
import { recaptchav3 } from 'recaptcha-playwright';

const browser = await chromium.launch({ headless: false });
const page = await browser.newPage();

// 1. Initialize solver listener before navigation
const solver = new recaptchav3.Solver(page, { timeout: 30 });

try {
  // 2. Navigate to page
  await page.goto('https://recaptcha-demo.appspot.com/recaptcha-v3-request-scores.php');

  // 3. Capture token
  const token = await solver.solveRecaptcha();
  console.log('Captured v3 Token:', token);

  // Read detected score if available
  const scoreLocator = page.getByText(/"score":\s*(\d(?:\.\d+)?)/);
  try {
    await scoreLocator.waitFor({ state: 'visible', timeout: 5000 });
    const score = /"score":\s*(\d(?:\.\d+)?)/.exec(await scoreLocator.innerText())?.[1];
    if (score !== undefined) console.log('Detected score:', score);
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
  }
} finally {
  solver.close();
  await browser.close();
}
```

---

### 4. reCAPTCHA v2 (Image Challenge with CapSolver)

To solve image challenges (e.g. crosswalks, traffic lights, bicycles):

```javascript
import { chromium } from 'playwright';
import { recaptchav2 } from 'recaptcha-playwright';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('https://www.google.com/recaptcha/api2/demo');

const solver = new recaptchav2.Solver(page, {
  capsolverApiKey: process.env.CAPSOLVER_API_KEY,
});

try {
  const token = await solver.solveRecaptcha({
    wait: true,
    imageChallenge: true, // Switch to image challenge
  });
  console.log('Image challenge solved:', token);
} finally {
  solver.close();
  await browser.close();
}
```

---

### 5. Custom Audio Transcriber (Whisper / Local Models)

You can plug in any Speech-to-Text backend (such as OpenAI Whisper, Vosk, or local models) by passing `transcribeAudio`:

```javascript
const solver = new recaptchav2.Solver(page, {
  transcribeAudio: async (mp3Buffer, language) => {
    // Call your own speech recognition service
    const transcription = await myCustomWhisperService(mp3Buffer, language);
    return transcription; // string | null
  },
});
```

---

## Timeouts and retries

Use one active call per solver instance. Wait for it to finish before starting the next call on that instance.

The v2 `waitTimeout` and v3 `timeout` options default to 30 seconds. Values up to and including `1000` are seconds. Larger values are milliseconds. For example, `30` and `30_000` both mean 30 seconds.

- **v2 frame wait**. With `wait: false` (the default), the solver ignores `waitTimeout`. With `wait: true`, the timer stops when an unchecked anchor can be clicked or an existing challenge is found. An expired wait raises `RecaptchaTimeoutError`. Setting `waitTimeout: 0` checks once, just like `wait: false`. If that check finds no usable frame, the solver throws `RecaptchaNotFoundError`.
- **v2 checkbox**. The solver clicks an unchecked anchor as soon as it is available, without waiting for its challenge frame to finish loading. It then allows 30 seconds for the checkbox interaction, initial challenge, or direct pass. If no `/recaptcha/(api2|enterprise)/reload` request is sent and the checkbox remains visible and unchecked 5 seconds after the click, it retries the click once. If both the checkbox and challenge are absent, the call fails with `RecaptchaNotFoundError`. If the wait expires, the call fails with `RecaptchaTimeoutError`. This timer is independent of `waitTimeout`.
- **v2 final result**. The solver returns after both the page interaction and verification response have completed. Once page interactions finish, it waits up to 30 seconds for a pending verification result and checks `textarea[name="g-recaptcha-response"]` for up to 3 seconds if no `userverify` token has been captured yet. If no result arrives, it throws `RecaptchaTimeoutError`. This timer is independent of `waitTimeout`.
- **v2 attempts**. The default is five. A per-call `attempts` value overrides the constructor setting. Only unsuccessful submissions count. An empty transcription, an empty classification or a switch to the next image set leaves the count unchanged. Dependency errors stop the call.
- **v2 dynamic images**. Each round of polling for replacement images has its own 60-second limit. The solver then continues with the current selection.
- **v3** uses the constructor's `timeout` unless overridden by `solveRecaptcha(timeout)`. A result received before the call is returned once. Main-frame navigation clears the cached result.

Both solvers stop waiting when the page or solver closes. Each call ignores response bodies that were still being read when a previous call finished. A custom transcriber is responsible for its own cleanup.

## Error Handling

```javascript
import {
  RecaptchaError,
  RecaptchaNotFoundError,
  RecaptchaRateLimitError,
  RecaptchaConnectionError,
  RecaptchaSolveError,
  RecaptchaTimeoutError,
  CapSolverError,
} from 'recaptcha-playwright';
```

`RecaptchaError` is the base class for all exceptions defined by this library. Use `instanceof` with the most specific class first. When an underlying exception is wrapped, it is available as `error.cause`.

- `RecaptchaNotFoundError` indicates that no unchecked challenge was found.
- `RecaptchaSolveError` covers exhausted attempts, failed downloads, verification errors, audio processing failures and a closed page or solver. Its subclasses are `RecaptchaRateLimitError`, `RecaptchaConnectionError` and `RecaptchaTimeoutError`.
- `RecaptchaRateLimitError` indicates that Google reported a rate limit.
- `RecaptchaConnectionError` indicates that reCAPTCHA reported it could not connect to the reCAPTCHA service.
- `RecaptchaTimeoutError` indicates that a v2 or v3 operation timed out.
- `CapSolverError` indicates a missing CapSolver API key, a failed request or an error response. It inherits from `RecaptchaError`.

---

## Running the Examples & Tests

The offline tests use Node.js with native TypeScript support and a local FFmpeg installation. The test command builds the package and checks its public declarations against an ES2020 TypeScript project before running the tests.

```bash
# Check types, then build and run the offline tests
pnpm typecheck
pnpm test

# Run reCAPTCHA v2 audio example
node examples/recaptchav2-audio.js

# Run reCAPTCHA v2 image challenge example (CapSolver)
node examples/recaptchav2-image.js

# Run reCAPTCHA v3 interception example
node examples/recaptchav3.js
```

---

## Changelog

See the [changelog](CHANGELOG.md) for release history.

---

## License

[MIT License](LICENSE)
