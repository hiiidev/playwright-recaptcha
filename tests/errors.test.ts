import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test, type TestContext } from 'node:test';
import type { Page } from 'playwright';
import {
  CapSolverError,
  RecaptchaBox,
  RecaptchaNotFoundError,
  RecaptchaSolveError,
  RecaptchaTimeoutError,
  RecaptchaV2Solver,
  transcribeWithGoogle,
  type RecaptchaV2Options,
} from 'recaptcha-playwright';

function mockPage() {
  return Object.assign(new EventEmitter(), { frames: () => [], isClosed: () => false });
}

function download(status = 200) {
  return { ok: () => status === 200, status: () => status, body: async () => Buffer.alloc(0) };
}

test('v2 distinguishes a missing frame from a timed out wait', async () => {
  const solver = new RecaptchaV2Solver(mockPage() as unknown as Page, { capsolverApiKey: '' });
  await assert.rejects(solver.solveRecaptcha(), RecaptchaNotFoundError);
  await assert.rejects(solver.solveRecaptcha({ wait: true, waitTimeout: 15 }), RecaptchaTimeoutError);
  await assert.rejects(solver.solveRecaptcha({ imageChallenge: true }), CapSolverError);
  solver.close();
});

function imageSolver(t: TestContext, solution: unknown = { objects: [] }) {
  const get = t.mock.fn(async () => download());
  const post = t.mock.fn(async () => ({
    ok: () => true,
    json: async () => ({ errorId: 0, solution }),
  }));
  const page = Object.assign(mockPage(), { request: { get, post } });
  let revision = 0;
  t.mock.method(RecaptchaBox, 'fromFrames', async () => ({
    checkbox: { isVisible: async () => false },
    imageChallengeButton: { isVisible: async () => false },
    imageChallenge: { locator: () => ({ first: () => ({ getAttribute: () => 'sample' }) }) },
    tileSelector: {
      nth: () => ({
        click() {}, evaluate() {},
        getAttribute: () => 'rc-imageselect-dynamic-selected',
        locator: () => ({ getAttribute: () => 'tile-' + revision++ }),
      }),
    },
    bframeFrame: { locator: () => ({ allInnerTexts: async () => ['test\nbus'] }) },
    rateLimitIsVisible: async () => false,
    anyChallengeIsVisible: async () => true,
    framesAreAttached: () => true,
  }));
  const solver = new RecaptchaV2Solver(page as unknown as Page, { attempts: 1, capsolverApiKey: 'test' });
  t.after(() => solver.close());
  const solve = () => solver.solveRecaptcha({ imageChallenge: true, waitTimeout: 100 });
  return { solve, get, post };
}

test('v2 stops on a failed service request or an exhausted image attempt', async t => {
  const { solve, post } = imageSolver(t);
  const cause = new Error('service unavailable');
  post.mock.mockImplementationOnce(async () => { throw cause; });
  await assert.rejects(solve(), err => err instanceof CapSolverError && err.cause === cause);
  await assert.rejects(solve(), { name: 'RecaptchaSolveError' });
  assert.equal(post.mock.callCount(), 2);
});

for (const [index, image] of ['initial image', 'replacement tile'].entries()) {
  test(`v2 does not submit a failed ${image} download to CapSolver`, async t => {
    const { solve, get, post } = imageSolver(t, { objects: [0] });
    get.mock.mockImplementationOnce(async () => download(503), index);
    await assert.rejects(solve(), { name: 'RecaptchaSolveError', message: /503/ });
    assert.equal(get.mock.callCount(), index + 1);
    assert.equal(post.mock.callCount(), index);
  });
}

for (const solution of [{ objects: { length: 1 } }, { objects: ['0'] }, { hasObject: 'false' }]) {
  test(`v2 rejects invalid CapSolver data ${JSON.stringify(solution)}`, async t => {
    const { solve, post } = imageSolver(t, solution);
    await assert.rejects(solve(), CapSolverError);
    assert.equal(post.mock.callCount(), 1);
  });
}

test('Google transcription distinguishes empty results, bad responses and missing credentials', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('{"result":[]}'));
  const audio = Buffer.alloc(0);
  await assert.rejects(transcribeWithGoogle(audio, 'en', ''), /GOOGLE_SPEECH_API_KEY/);
  assert.equal(fetch.mock.callCount(), 0);
  assert.equal(await transcribeWithGoogle(audio, 'en', 'test-key'), null);
  fetch.mock.mockImplementation(async () => new Response('', { status: 403 }));
  await assert.rejects(transcribeWithGoogle(audio, 'en', 'test-key'), /HTTP 403/);
  fetch.mock.mockImplementation(async () => new Response('not JSON'));
  await assert.rejects(transcribeWithGoogle(audio, 'en', 'test-key'),
    err => err instanceof RecaptchaSolveError && err.cause instanceof SyntaxError);
});

function audioSolver(t: TestContext, options: RecaptchaV2Options, status = 200) {
  const verification = {
    ok: () => status === 200,
    status: () => status,
    url: () => 'https://example.invalid/recaptcha/api2/userverify',
    text: async () => status === 200 ? '["uvresp","sample"]' : '',
    finished: async () => null,
  };
  const page = Object.assign(mockPage(), {
    request: { get: async () => download() },
    waitForResponse: async () => verification,
  });
  const actions: string[] = [];
  let revision = 0;
  const box = {
    anchorFrame: { url: () => 'https://example.invalid/' },
    checkbox: { isVisible: async () => false },
    audioChallengeButton: { isVisible: async () => false },
    rateLimitIsVisible: async () => false,
    anyChallengeIsVisible: async () => true,
    audioChallengeIsVisible: async () => true,
    audioDownloadButton: { getAttribute: async () => 'sample-' + revision },
    newChallengeButton: { click: async () => { revision++; actions.push('reload'); } },
    audioChallengeTextbox: {
      clear: async () => { actions.push('clear'); },
      pressSequentially: async (text: string, options: { delay?: number }) => {
        assert.equal(options.delay, undefined);
        actions.push(text);
      },
    },
    verifyButton: {
      async click() {
        actions.push('verify');
        page.emit('response', verification);
      },
    },
    framesAreAttached: () => false,
    framesAreDetached: () => true,
  };
  t.mock.method(RecaptchaBox, 'fromFrames', async () => box);
  const solver = new RecaptchaV2Solver(page as unknown as Page, options);
  t.after(() => solver.close());
  return { solver, actions, page };
}

test('v2 clears the previous answer and calls pressSequentially once without a delay', async t => {
  const { solver, actions } = audioSolver(t, { transcribeAudio: async () => 'test answer' });
  assert.equal(await solver.solveRecaptcha(), 'sample');
  assert.deepEqual(actions, ['clear', 'test answer', 'verify']);
});

test('v2 reports a verification HTTP error without waiting for a token', async t => {
  const { solver } = audioSolver(t, { transcribeAudio: async () => 'test answer' }, 503);
  await assert.rejects(solver.solveRecaptcha({ waitTimeout: 100 }),
    { name: 'RecaptchaSolveError', message: /503/ });
});

test('v2 counts empty transcriptions and stops before requesting an extra attempt', async t => {
  const transcribeAudio = t.mock.fn(async () => null);
  const { solver, actions } = audioSolver(t, { transcribeAudio });
  await assert.rejects(solver.solveRecaptcha({ attempts: 2 }), { name: 'RecaptchaSolveError' });
  assert.equal(transcribeAudio.mock.callCount(), 2);
  assert.deepEqual(actions, ['reload']);
});

test('v2 preserves a transcriber failure as the cause and does not retry it', async t => {
  const cause = new Error('transcription failed');
  const { solver, actions } = audioSolver(t, { transcribeAudio: async () => { throw cause; } });
  await assert.rejects(solver.solveRecaptcha(),
    err => err instanceof RecaptchaSolveError && err.cause === cause);
  assert.deepEqual(actions, []);
});

test('v2 reports a request timeout as a timeout and preserves the underlying error', async t => {
  const { solver, page } = audioSolver(t, {});
  const timeout = new Error('Request timed out');
  timeout.name = 'TimeoutError';
  t.mock.method(page.request, 'get', async () => { throw timeout; });
  await assert.rejects(solver.solveRecaptcha(),
    err => err instanceof RecaptchaTimeoutError && err.cause === timeout);
});

test('v2 reports a missing FFmpeg binary instead of repeating the request', async t => {
  const { solver, actions } = audioSolver(t, { ffmpegPath: '/nonexistent/ffmpeg', googleSpeechApiKey: 'test' });
  await assert.rejects(solver.solveRecaptcha(), err =>
    err instanceof RecaptchaSolveError &&
    err.cause instanceof Error && 'code' in err.cause && err.cause.code === 'ENOENT'
  );
  assert.deepEqual(actions, []);
});

test('v2 ignores a late transcription after its deadline', async t => {
  let finish: (text: string) => void;
  const pending = new Promise<string>(resolve => { finish = resolve; });
  const { solver, actions } = audioSolver(t, { transcribeAudio: () => pending });
  await assert.rejects(solver.solveRecaptcha({ waitTimeout: 15 }), RecaptchaTimeoutError);
  finish!('late answer');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(actions, []);
});

test('v2 does not start transcription when the audio arrives after the deadline', async t => {
  const transcribeAudio = t.mock.fn(async () => 'test answer');
  const { solver, page } = audioSolver(t, { transcribeAudio });
  let finish: () => void;
  const pending = new Promise<void>(resolve => { finish = resolve; });
  const body = t.mock.fn(async () => { await pending; return Buffer.alloc(0); });
  t.mock.method(page.request, 'get', async () => ({ ...download(), body }));
  await assert.rejects(solver.solveRecaptcha({ waitTimeout: 15 }), RecaptchaTimeoutError);
  assert.equal(body.mock.callCount(), 1);
  finish!();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(transcribeAudio.mock.callCount(), 0);
});
