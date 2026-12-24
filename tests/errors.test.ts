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
  return {
    ok: () => status === 200,
    status: () => status,
    body: async () => Buffer.alloc(0),
    dispose: async () => {},
  };
}

test('v2 ignores waitTimeout when not waiting for frames', async () => {
  const solver = new RecaptchaV2Solver(mockPage() as unknown as Page, { capsolverApiKey: '' });
  await assert.rejects(solver.solveRecaptcha({ waitTimeout: 0 }), RecaptchaNotFoundError);
  await assert.rejects(solver.solveRecaptcha({ imageChallenge: true }), CapSolverError);
  solver.close();
});

for (const [waitTimeout, ms] of [[undefined, 30_000], [0.5, 500], [1000, 1_000_000], [1001, 1001]] as const) {
  test(`v2 waits ${ms} ms for frames with waitTimeout ${waitTimeout}`, async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const page = mockPage();
    const solver = new RecaptchaV2Solver(page as unknown as Page);
    const expired = assert.rejects(solver.solveRecaptcha({ wait: true, waitTimeout }), RecaptchaTimeoutError);
    t.mock.timers.tick(ms - 1);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(page.listenerCount('response'), 1);
    t.mock.timers.tick(1);
    await expired;
    assert.deepEqual(page.eventNames(), []);
  });
}

function imageSolver(t: TestContext, solution: unknown = { objects: [0] }) {
  const get = t.mock.fn(async () => download());
  const disposeService = t.mock.fn(async () => {});
  const post = t.mock.fn(async (_url?: unknown, _opts?: { data?: { task?: { question?: string } } }) => ({
    ok: () => true,
    json: async () => ({ errorId: 0, solution }),
    dispose: disposeService,
  }));
  const page = Object.assign(mockPage(), { request: { get, post }, waitForResponse: async () => {} });
  const actions: string[] = [];
  const next = { isHidden: t.mock.fn(() => true), click: () => actions.push('next') };
  const getClass = t.mock.fn(() => '');
  let revision = 0;
  const getSource = t.mock.fn(() => 'tile-' + revision++);
  t.mock.method(RecaptchaBox, 'fromFrames', async () => ({
    checkbox: { isVisible: async () => false },
    imageChallengeButton: { isVisible: async () => false },
    imageChallenge: { locator: () => ({ first: () => ({ getAttribute: () => 'sample' }) }) },
    tileSelector: {
      nth: () => ({
        click() {}, evaluate() {},
        getAttribute: getClass,
        locator: () => ({ getAttribute: getSource }),
      }),
    },
    bframeFrame: {
      locator: (selector: string) => ({
        allInnerTexts: async () => selector.includes('strong') ? ['bus'] : ['test\nbus'],
      }),
    },
    rateLimitIsVisible: async () => false,
    connectionErrorIsVisible: async () => false,
    anyChallengeIsVisible: async () => true,
    framesAreAttached: () => true,
    framesAreDetached: () => false,
    skipButton: { or: () => next },
    newChallengeButton: {
      click() {
        actions.push('reload');
        page.emit('response', { ...download(), url: () => 'https://example.invalid/recaptcha/api2/payload' });
      },
    },
    verifyButton: { click: () => actions.push('verify') },
    challengeIsSolved: async () => false,
    tryAgainIsVisible: async () => true,
  }));
  const solver = new RecaptchaV2Solver(page as unknown as Page, { attempts: 1, capsolverApiKey: 'test' });
  t.after(() => solver.close());
  const solve = () => solver.solveRecaptcha({ imageChallenge: true, wait: true, waitTimeout: 1 });
  return { solve, get, post, next, actions, getClass, getSource, disposeService, page };
}

test('v2 stops on a failed service request or an exhausted image attempt', async t => {
  const { solve, post, actions } = imageSolver(t);
  const cause = new Error('service unavailable');
  post.mock.mockImplementationOnce(async () => { throw cause; });
  await assert.rejects(solve(), err => err instanceof CapSolverError && err.cause === cause);
  await assert.rejects(solve(), { name: 'RecaptchaSolveError' });
  assert.equal(post.mock.callCount(), 2);
  assert.deepEqual(actions, ['verify']);
});

test('v2 counts only the failed submission after an empty classification and another image set', async t => {
  const { solve, post, next, actions } = imageSolver(t);
  post.mock.mockImplementationOnce(async () => ({
    ok: () => true,
    json: async () => ({ errorId: 0, solution: { objects: [] } }),
    dispose: t.mock.fn(async () => {}),
  }));
  next.isHidden.mock.mockImplementationOnce(() => false);
  await assert.rejects(solve(), { name: 'RecaptchaSolveError' });
  assert.deepEqual(actions, ['reload', 'next', 'verify']);
  assert.equal(post.mock.callCount(), 3);
});

test('v2 stops polling dynamic images after 60 seconds independently of the frame timeout', async t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] });
  const { solve, getClass, getSource, actions } = imageSolver(t);
  getClass.mock.mockImplementation(() => 'rc-imageselect-dynamic-selected');
  getSource.mock.mockImplementation(() => 'unchanged');
  const failed = assert.rejects(solve(), { name: 'RecaptchaSolveError' });
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(59_750);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(actions, []);
  t.mock.timers.tick(250);
  await failed;
  assert.deepEqual(actions, ['verify']);
});

for (const [index, image] of ['initial image', 'replacement tile'].entries()) {
  test(`v2 does not submit a failed ${image} download to CapSolver`, async t => {
    const { solve, get, post, getClass } = imageSolver(t);
    getClass.mock.mockImplementation(() => 'rc-imageselect-dynamic-selected');
    const failed = download(503);
    const dispose = t.mock.method(failed, 'dispose');
    get.mock.mockImplementationOnce(async () => failed, index);
    await assert.rejects(solve(), { name: 'RecaptchaSolveError', message: /503/ });
    assert.equal(get.mock.callCount(), index + 1);
    assert.equal(post.mock.callCount(), index);
    assert.equal(dispose.mock.callCount(), 1);
  });

  test(`v2 preserves the cause of a failed ${image} request`, async t => {
    const { solve, get, post, getClass } = imageSolver(t);
    getClass.mock.mockImplementation(() => 'rc-imageselect-dynamic-selected');
    const cause = new Error('connection failed');
    get.mock.mockImplementationOnce(async () => { throw cause; }, index);
    await assert.rejects(solve(), err => err instanceof RecaptchaSolveError && err.cause === cause);
    assert.equal(post.mock.callCount(), index);
  });
}

test('v2 releases the image when reading its body fails', async t => {
  const { solve, get, post } = imageSolver(t);
  const cause = new Error('body interrupted');
  const dispose = t.mock.fn(async () => {});
  get.mock.mockImplementationOnce(async () => ({
    ...download(), dispose, body: async () => { throw cause; },
  }));
  await assert.rejects(solve(), err => err instanceof RecaptchaSolveError && err.cause === cause);
  assert.equal(dispose.mock.callCount(), 1);
  assert.equal(post.mock.callCount(), 0);
});

test('v2 releases both downloaded images and service responses after reading them', async t => {
  const { solve, get, disposeService, actions } = imageSolver(t);
  const response = download();
  const dispose = t.mock.method(response, 'dispose');
  get.mock.mockImplementationOnce(async () => response);
  await assert.rejects(solve(), { name: 'RecaptchaSolveError' });
  assert.deepEqual(actions, ['verify']);
  assert.equal(dispose.mock.callCount(), 1);
  assert.equal(disposeService.mock.callCount(), 1);
});

test('v2 leaves responses received from page events to the browser', async t => {
  const { solve, get, page, actions } = imageSolver(t);
  const result = solve();
  const dispose = t.mock.fn(async () => {});
  page.emit('response', { ...download(), dispose, url: () => 'https://example.invalid/recaptcha/api2/payload' });
  await assert.rejects(result, { name: 'RecaptchaSolveError' });
  assert.deepEqual(actions, ['verify']);
  assert.equal(get.mock.callCount(), 0);
  assert.equal(dispose.mock.callCount(), 0);
});

for (const solution of [{ objects: { length: 1 } }, { objects: ['0'] }, { hasObject: 'false' }]) {
  test(`v2 rejects invalid CapSolver data ${JSON.stringify(solution)}`, async t => {
    const { solve, post, disposeService } = imageSolver(t, solution);
    await assert.rejects(solve(), CapSolverError);
    assert.equal(post.mock.callCount(), 1);
    assert.equal(disposeService.mock.callCount(), 1);
  });
}

test('Google transcription uses the built-in key unless the caller supplies one', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('{"result":[]}'));
  const audio = Buffer.alloc(0);
  assert.equal(await transcribeWithGoogle(audio), null);
  assert.equal(await transcribeWithGoogle(audio, 'en', 'test-key'), null);
  const [builtin, override] = fetch.mock.calls.map(call =>
    new URL(String(call.arguments[0])).searchParams.get('key')
  );
  assert.ok(builtin && builtin !== 'undefined');
  assert.equal(override, 'test-key');
});

test('Google transcription distinguishes HTTP errors from invalid responses', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 403 }));
  const audio = Buffer.alloc(0);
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
  let solved = false;
  const box = {
    anchorFrame: { url: () => 'https://example.invalid/' },
    checkbox: { isVisible: async () => false },
    audioChallengeButton: { isVisible: async () => false },
    rateLimitIsVisible: async () => false,
    connectionErrorIsVisible: async () => false,
    anyChallengeIsVisible: async () => true,
    audioChallengeIsVisible: async () => true,
    audioDownloadButton: { getAttribute: async () => 'sample-' + revision },
    newChallengeButton: { click: async () => { revision++; actions.push('reload'); } },
    audioChallengeTextbox: {
      fill: async (text: string, options: { signal: AbortSignal; timeout?: number }) => {
        assert.equal(text, '');
        assert.equal(options.signal.aborted, false);
        assert.equal(options.timeout, undefined);
        actions.push('clear');
      },
      type: async (text: string, options: { signal: AbortSignal; timeout?: number }) => {
        assert.equal(options.signal.aborted, false);
        assert.equal(options.timeout, undefined);
        actions.push(text);
      },
      press: async (key: string, options: { signal: AbortSignal; timeout?: number }) => {
        assert.equal(key, 'Enter');
        assert.equal(options.signal.aborted, false);
        assert.equal(options.timeout, undefined);
        actions.push('submit');
        solved = true;
        page.emit('response', verification);
      },
    },
    verifyButton: {
      async click() {
        actions.push('verify');
      },
    },
    framesAreAttached: () => true,
    framesAreDetached: () => false,
    challengeIsSolved: async () => solved,
    solveFailureIsVisible: async () => true,
  };
  t.mock.method(RecaptchaBox, 'fromFrames', async () => box);
  const solver = new RecaptchaV2Solver(page as unknown as Page, options);
  t.after(() => solver.close());
  return { solver, actions, page, box, verification };
}

test('v2 releases the audio response before invoking a custom transcriber', async t => {
  const response = download();
  const dispose = t.mock.method(response, 'dispose');
  const { solver, page } = audioSolver(t, {
    transcribeAudio: async () => {
      assert.equal(dispose.mock.callCount(), 1);
      return 'answer';
    },
  });
  t.mock.method(page.request, 'get', async () => response);
  assert.equal(await solver.solveRecaptcha(), 'sample');
  assert.equal(dispose.mock.callCount(), 1);
});

test('v2 enters and submits the complete answer with keyboard events', async t => {
  const { solver, actions } = audioSolver(t, { transcribeAudio: async () => 'test answer' });
  assert.equal(await solver.solveRecaptcha(), 'sample');
  assert.deepEqual(actions, ['clear', 'test answer', 'submit']);
});

test('v2 reports a verification HTTP error without waiting for a token', async t => {
  const { solver } = audioSolver(t, { transcribeAudio: async () => 'test answer' }, 503);
  await assert.rejects(solver.solveRecaptcha(),
    { name: 'RecaptchaSolveError', message: /503/ });
});

test('v2 does not count empty transcriptions as submissions', async t => {
  const transcribeAudio = t.mock.fn(async (): Promise<string | null> => 'answer');
  transcribeAudio.mock.mockImplementationOnce(async () => null);
  const { solver, actions } = audioSolver(t, { transcribeAudio, attempts: 1 });
  assert.equal(await solver.solveRecaptcha(), 'sample');
  assert.equal(transcribeAudio.mock.callCount(), 2);
  assert.deepEqual(actions, ['reload', 'clear', 'answer', 'submit']);
});

test('v2 stops after the requested number of failed submissions', async t => {
  const { solver, actions, box, verification } = audioSolver(t, { attempts: 1, transcribeAudio: async () => 'answer' });
  verification.text = async () => '';
  box.challengeIsSolved = async () => false;
  box.framesAreAttached = () => true;
  box.framesAreDetached = () => false;
  await assert.rejects(solver.solveRecaptcha({ attempts: 2 }), { name: 'RecaptchaSolveError' });
  assert.deepEqual(actions, ['clear', 'answer', 'submit', 'clear', 'answer', 'submit']);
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
  const { solver, actions } = audioSolver(t, { ffmpegPath: '/nonexistent/ffmpeg' });
  await assert.rejects(solver.solveRecaptcha(), err =>
    err instanceof RecaptchaSolveError &&
    err.cause instanceof Error && 'code' in err.cause && err.cause.code === 'ENOENT'
  );
  assert.deepEqual(actions, []);
});

test('v2 stops the frame timer before transcription starts', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let finish!: (text: string) => void;
  const pending = new Promise<string>(resolve => { finish = resolve; });
  const { solver } = audioSolver(t, { transcribeAudio: () => pending });
  const result = solver.solveRecaptcha({ wait: true, waitTimeout: 1 });
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(31_000);
  finish('answer');
  assert.equal(await result, 'sample');
});

test('v2 ignores a late transcription after close', async t => {
  let finish: (text: string) => void;
  const pending = new Promise<string>(resolve => { finish = resolve; });
  const { solver, actions } = audioSolver(t, { transcribeAudio: () => pending });
  const result = solver.solveRecaptcha();
  await new Promise(resolve => setImmediate(resolve));
  solver.close();
  await assert.rejects(result, { name: 'RecaptchaSolveError', message: /closed/ });
  finish!('late answer');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(actions, []);
});

test('v2 does not start transcription when the audio arrives after page close', async t => {
  const transcribeAudio = t.mock.fn(async () => 'test answer');
  const { solver, page } = audioSolver(t, { transcribeAudio });
  let finish: () => void;
  const pending = new Promise<void>(resolve => { finish = resolve; });
  const body = t.mock.fn(async () => { await pending; return Buffer.alloc(0); });
  t.mock.method(page.request, 'get', async () => ({ ...download(), body }));
  const result = solver.solveRecaptcha();
  await new Promise(resolve => setImmediate(resolve));
  page.emit('close');
  await assert.rejects(result, { name: 'RecaptchaSolveError', message: /closed/ });
  assert.equal(body.mock.callCount(), 1);
  finish!();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(transcribeAudio.mock.callCount(), 0);
});

test('v2 times out waiting for the audio download link instead of polling forever', async t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] });
  const { solver, box } = audioSolver(t, { transcribeAudio: async () => 'answer' });
  box.audioChallengeIsVisible = async () => false;
  const failed = assert.rejects(solver.solveRecaptcha(), {
    name: 'RecaptchaTimeoutError',
    message: /audio challenge/,
  });
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(30_000);
  await failed;
});

test('v2 stops waiting for an image payload after the reload timeout', async t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] });
  const { solve, page } = imageSolver(t, { objects: [] });
  page.emit = (() => true) as typeof page.emit;
  const failed = assert.rejects(solve(), {
    name: 'RecaptchaTimeoutError',
    message: /image challenge payload/,
  });
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(30_000);
  await failed;
});

test('v2 reads the image task object from the description strong element before falling back', async t => {
  const { solve, post } = imageSolver(t);
  await assert.rejects(solve(), { name: 'RecaptchaSolveError' });
  assert.equal(post.mock.calls[0]?.arguments[1]?.data?.task?.question, '/m/01bjv');
});
