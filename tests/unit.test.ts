import { test, describe, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { EventEmitter } from 'node:events';
import type { Frame, Page } from 'playwright';
import {
  CapSolverError,
  RecaptchaConnectionError,
  RecaptchaError,
  RecaptchaNotFoundError,
  RecaptchaRateLimitError,
  RecaptchaSolveError,
  RecaptchaTimeoutError,
  ELEMENT_TRANSLATIONS,
  OBJECT_TRANSLATIONS,
  getTranslationsPattern,
  RecaptchaBox,
  RecaptchaV2Solver,
  convertMp3ToFlac,
} from 'recaptcha-playwright';
import { spawn } from 'child_process';

describe('Error Classes', () => {
  test('RecaptchaError hierarchy', () => {
    const notFound = new RecaptchaNotFoundError();
    assert.ok(notFound instanceof Error);
    assert.ok(notFound instanceof RecaptchaError);
    assert.strictEqual(notFound.name, 'RecaptchaNotFoundError');
    assert.strictEqual(notFound.message, 'The reCAPTCHA was not found.');

    const rateLimit = new RecaptchaRateLimitError();
    assert.ok(rateLimit instanceof RecaptchaSolveError);
    assert.ok(rateLimit instanceof RecaptchaError);

    const connectionError = new RecaptchaConnectionError();
    assert.ok(connectionError instanceof RecaptchaSolveError);
    assert.ok(connectionError instanceof RecaptchaError);
    assert.strictEqual(connectionError.name, 'RecaptchaConnectionError');
    assert.strictEqual(connectionError.message, 'Could not connect to the reCAPTCHA service.');

    const timeout = new RecaptchaTimeoutError();
    assert.ok(timeout instanceof RecaptchaSolveError);
    assert.ok(timeout instanceof RecaptchaError);

    const capsolver = new CapSolverError('Custom CapSolver message');
    assert.ok(capsolver instanceof RecaptchaError);
    assert.strictEqual(capsolver.message, 'Custom CapSolver message');
    assert.strictEqual(capsolver.name, 'CapSolverError');
  });

  for (const [format, load] of [
    ['ESM', (name: string) => import(name)],
    ['CommonJS', createRequire(import.meta.url)],
  ] as const) {
    test(`${format} subpath errors match root error classes`, async () => {
      const root = await load('recaptcha-playwright');
      const v2 = await load('recaptcha-playwright/recaptchav2');
      const v3 = await load('recaptcha-playwright/recaptchav3');

      assert.throws(
        () => v2.RecaptchaBox.getRecaptchaFramePairs([]),
        (err: unknown) => err instanceof root.RecaptchaNotFoundError && err instanceof root.RecaptchaError
      );
      const solver = new v3.Solver({ on() {}, off() {}, isClosed: () => false });
      await assert.rejects(
        solver.solveRecaptcha(0),
        (err: unknown) => err instanceof root.RecaptchaTimeoutError && err instanceof root.RecaptchaError
      );
      solver.close();
    });
  }
});

describe('Translations and Regex Patterns', () => {
  test('im_not_a_robot matches multiple languages', () => {
    const pattern = getTranslationsPattern(ELEMENT_TRANSLATIONS.im_not_a_robot);

    // English
    assert.match("I'm not a robot", pattern);
    // Russian
    assert.match('Я не робот', pattern);
    // Chinese
    assert.match('进行人机身份验证', pattern);
    // Spanish
    assert.match('No soy un robot', pattern);
    // French
    assert.match('Je ne suis pas un robot', pattern);
    // German
    assert.match('Ich bin kein Roboter', pattern);
    // Dutch
    assert.match('Ik ben geen robot', pattern);
    // Italian
    assert.match('Non sono un robot', pattern);
    // Portuguese
    assert.match('Não sou um robô', pattern);
    // Additional locales
    assert.match('私はロボットではありません', pattern);
    assert.match('로봇이 아닙니다.', pattern);
    assert.match('我不是機器人', pattern);
    assert.match('Tôi không phải là người máy', pattern);
    assert.match('Nie jestem robotem', pattern);
    assert.match('Ben robot değilim', pattern);
    assert.match('أنا لست برنامج روبوت', pattern);

    // Should not match random text
    assert.doesNotMatch('Click here to continue', pattern);
  });

  test('button and challenge translations', () => {
    const audioPattern = getTranslationsPattern(ELEMENT_TRANSLATIONS.get_an_audio_challenge);
    assert.match('Get an audio challenge', audioPattern);
    assert.match('改用音频验证', audioPattern);

    const verifyPattern = getTranslationsPattern(ELEMENT_TRANSLATIONS.verify);
    assert.match('Verify', verifyPattern);
    assert.match('验证', verifyPattern);
    assert.match('Подтвердить', verifyPattern);

    const connectionPattern = getTranslationsPattern(
      ELEMENT_TRANSLATIONS.could_not_connect_to_recaptcha_service
    );
    assert.match('Could not connect to the reCAPTCHA service.', connectionPattern);
    assert.match('Could not connect to the reCAPTCHA service', connectionPattern);
    assert.match('无法连接到 reCAPTCHA 服务。', connectionPattern);
    assert.match('Не удается связаться с сервисом reCAPTCHA.', connectionPattern);
    assert.match("Impossible d'établir une connexion avec le service reCAPTCHA.", connectionPattern);
    assert.match('Não foi possível conectar-se ao serviço reCAPTCHA.', connectionPattern);
    assert.match('reCAPTCHA サービスに接続できませんでした', connectionPattern);
    assert.match('reCAPTCHA 서비스에 연결할 수 없습니다', connectionPattern);
    assert.match('無法連至 reCAPTCHA 服務', connectionPattern);
    assert.match('Não foi possível ligar ao serviço reCAPTCHA', connectionPattern);
    assert.match('Không thể kết nối với dịch vụ reCAPTCHA', connectionPattern);
    assert.match('Nie można połączyć się z usługą reCAPTCHA', connectionPattern);
    assert.match('reCAPTCHA hizmetiyle bağlantı kurulamadı', connectionPattern);
    assert.match('تعذَّر الاتصال بخدمة reCAPTCHA', connectionPattern);
    assert.doesNotMatch('Could not connect to the server', connectionPattern);
    assert.doesNotMatch('Please upgrade to a supported browser to get a reCAPTCHA challenge.', connectionPattern);
  });

  test('object translations have expected categories', () => {
    assert.ok(OBJECT_TRANSLATIONS.bus.includes('公交车'));
    assert.ok(OBJECT_TRANSLATIONS.crosswalks.includes('人行横道'));
    assert.ok(OBJECT_TRANSLATIONS.traffic_lights.includes('红绿灯'));
    assert.ok(OBJECT_TRANSLATIONS.bicycles.includes('自行车'));
    assert.ok(OBJECT_TRANSLATIONS.taxis.includes('タクシー'));
    assert.ok(OBJECT_TRANSLATIONS.taxis.includes('taksówkami'));
    assert.ok(OBJECT_TRANSLATIONS.taxis.includes('سيارة أجرة'));
    assert.ok(OBJECT_TRANSLATIONS.crosswalks.includes('passadeiras'));
    assert.ok(OBJECT_TRANSLATIONS.stairs.includes('Merdiven'));
    assert.ok(OBJECT_TRANSLATIONS.fire_hydrant.includes('소화전'));
    assert.ok(OBJECT_TRANSLATIONS.parking_meters.includes('máy tính tiền đỗ xe'));
    assert.ok(OBJECT_TRANSLATIONS.bridges.includes('橋梁'));
  });
});

describe('RecaptchaBox Frame Detection Logic', () => {
  test('correctly pairs anchor and bframe matching IDs', () => {
    const mockAnchorFrame = {
      name: () => 'a-xyz123',
      url: () => 'https://www.google.com/recaptcha/api2/anchor?k=somekey',
    } as any;

    const mockBframeFrame = {
      name: () => 'c-xyz123',
      url: () => 'https://www.google.com/recaptcha/api2/bframe?k=somekey',
    } as any;

    const mockOtherFrame = {
      name: () => 'other',
      url: () => 'https://example.com',
    } as any;

    const pairs = RecaptchaBox.getRecaptchaFramePairs([
      mockOtherFrame,
      mockAnchorFrame,
      mockBframeFrame,
    ]);

    assert.strictEqual(pairs.length, 1);
    assert.strictEqual(pairs[0][0], mockAnchorFrame);
    assert.strictEqual(pairs[0][1], mockBframeFrame);
  });

  test('throws RecaptchaNotFoundError when no frames match', () => {
    const mockOtherFrame = {
      name: () => 'other',
      url: () => 'https://example.com',
    } as any;

    assert.throws(
      () => RecaptchaBox.getRecaptchaFramePairs([mockOtherFrame]),
      RecaptchaNotFoundError
    );
  });

  test('returns an unchecked box before inspecting challenge controls', async () => {
    const checkbox = {
      isVisible: async () => true,
      isChecked: async () => false,
    };
    let challengeChecks = 0;
    const challenge = {
      isVisible: async () => {
        challengeChecks++;
        return false;
      },
    };
    const anchor = {
      name: () => 'a-fast',
      url: () => 'https://example.invalid/recaptcha/api2/anchor',
      isDetached: () => false,
      getByRole: () => checkbox,
    } as any;
    const bframe = {
      name: () => 'c-fast',
      url: () => 'https://example.invalid/recaptcha/api2/bframe',
      isDetached: () => false,
      getByRole: () => challenge,
    } as any;

    const box = await RecaptchaBox.fromFrames([anchor, bframe]);
    assert.strictEqual(box.anchorFrame, anchor);
    assert.equal(challengeChecks, 0);
  });

  test('detects connection error across single- and multi-sentence localized text and respects detached frames', async () => {
    const locator = (visible: boolean) => ({
      first() { return this; },
      isVisible: async () => visible,
    });
    const anchor = {
      name: () => 'a-conn',
      url: () => 'https://example.invalid/recaptcha/api2/anchor',
      isDetached: () => false,
    } as unknown as Frame;

    const matchText = (text: string) => ({
      isDetached: () => false,
      getByText: (pattern: RegExp) => locator(pattern.test(text)),
    }) as unknown as Frame;

    assert.equal(
      await new RecaptchaBox(anchor, matchText('Could not connect to the reCAPTCHA service.')).connectionErrorIsVisible(),
      true
    );
    assert.equal(
      await new RecaptchaBox(
        anchor,
        matchText('Could not connect to the reCAPTCHA service. Please check your internet connection and reload to get a reCAPTCHA challenge.')
      ).connectionErrorIsVisible(),
      true
    );
    assert.equal(
      await new RecaptchaBox(
        anchor,
        matchText('无法连接到 reCAPTCHA 服务。请检查您的互联网连接，然后重新加载网页以获取 reCAPTCHA 验证任务。')
      ).connectionErrorIsVisible(),
      true
    );
    assert.equal(
      await new RecaptchaBox(
        anchor,
        matchText('Please upgrade to a supported browser to get a reCAPTCHA challenge.')
      ).connectionErrorIsVisible(),
      false
    );

    const detachedFrame = {
      isDetached: () => true,
      getByText: () => locator(true),
    } as unknown as Frame;
    assert.equal(await RecaptchaBox.frameHasConnectionError(detachedFrame), false);
    assert.equal(await new RecaptchaBox(anchor, detachedFrame).connectionErrorIsVisible(), false);
  });

  test('uses first() for text visibility checks to avoid strict-mode false negatives', async () => {
    const strictLocator = {
      first() {
        return { isVisible: async () => true };
      },
      isVisible: async () => {
        throw new Error('strict mode violation: resolved to 2 elements');
      },
    };
    const anchor = {
      name: () => 'a-strict',
      url: () => 'https://example.invalid/recaptcha/api2/anchor',
      isDetached: () => false,
    } as unknown as Frame;
    const bframe = {
      isDetached: () => false,
      getByText: () => strictLocator,
    } as unknown as Frame;
    const box = new RecaptchaBox(anchor, bframe);
    assert.equal(await box.rateLimitIsVisible(), true);
    assert.equal(await box.solveFailureIsVisible(), true);
    assert.equal(await box.tryAgainIsVisible(), true);
    assert.equal(await box.checkNewImagesIsVisible(), true);
    assert.equal(await box.selectAllMatchingIsVisible(), true);
  });

  test('imageChallengeIsVisible checks isVisible before isEnabled so absent buttons do not block', async () => {
    let enabledCalled = false;
    const missingButton = {
      or() { return this; },
      first() { return this; },
      isVisible: async () => false,
      isEnabled: async () => {
        enabledCalled = true;
        return false;
      },
    };
    const anchor = {
      name: () => 'a-img',
      url: () => 'https://example.invalid/recaptcha/api2/anchor',
      isDetached: () => false,
    } as unknown as Frame;
    const bframe = {
      isDetached: () => false,
      getByRole: () => missingButton,
    } as unknown as Frame;
    const box = new RecaptchaBox(anchor, bframe);
    assert.equal(await box.imageChallengeIsVisible(), false);
    assert.equal(enabledCalled, false);
  });
});

describe('Audio Conversion with FFmpeg', () => {
  test('convertMp3ToFlac produces valid FLAC data', async () => {
    // Generate a short 0.2s synthetic MP3 in memory using ffmpeg
    const mp3Buffer = await new Promise<Buffer>((resolve, reject) => {
      const proc = spawn('ffmpeg', [
        '-f', 'lavfi',
        '-i', 'sine=frequency=1000:duration=0.2',
        '-f', 'mp3',
        'pipe:1',
      ]);
      const chunks: Buffer[] = [];
      proc.stdout.on('data', (d) => chunks.push(d));
      proc.on('close', (code) => {
        if (code === 0) resolve(Buffer.concat(chunks));
        else reject(new Error(`Failed to generate mp3: ${code}`));
      });
      proc.on('error', reject);
    });

    assert.ok(mp3Buffer.length > 0);

    const flacBuffer = await convertMp3ToFlac(mp3Buffer);
    assert.ok(flacBuffer.length > 0);
    // FLAC header magic bytes: "fLaC" (0x66, 0x4C, 0x61, 0x43)
    assert.strictEqual(flacBuffer.subarray(0, 4).toString('ascii'), 'fLaC');
  });
});

describe('RecaptchaV2Solver', () => {
  function createPage(closed = false) {
    return Object.assign(new EventEmitter(), { frames: (): Frame[] => [], isClosed: () => closed });
  }

  function setupCheckbox(t: TestContext) {
    const page = createPage();
    const box = {
      rateLimitIsVisible: async () => false,
      connectionErrorIsVisible: async () => false,
      checkbox: { isVisible: async () => true, click: t.mock.fn(async () => {}) },
      framesAreAttached: () => false,
      framesAreDetached: () => true,
      anyChallengeIsVisible: async () => false,
      challengeIsSolved: async () => false,
    };
    const fromFrames = t.mock.method(RecaptchaBox, 'fromFrames', async () => box);
    const solver = new RecaptchaV2Solver(page as unknown as Page);
    return { page, solver, fromFrames, box };
  }

  test('reports a checkbox that disappears between frame discovery and the click', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const isVisible = t.mock.fn(async () => false);
    isVisible.mock.mockImplementationOnce(async () => true);
    const checkbox = { isVisible, isChecked: async () => false, click: t.mock.fn() };
    const hidden = {
      isVisible: async () => false,
      isEnabled: async () => false,
      first() { return this; },
      or() { return this; },
    };
    const frames = [
      {
        name: () => 'a-test', url: () => 'https://example.invalid/recaptcha/api2/anchor',
        isDetached: () => false, getByRole: () => checkbox, getByText: () => hidden,
      },
      {
        name: () => 'c-test', url: () => 'https://example.invalid/recaptcha/api2/bframe',
        isDetached: () => false, getByRole: () => hidden, getByText: () => hidden,
      },
    ];
    const page = Object.assign(createPage(), { frames: () => frames });
    const solver = new RecaptchaV2Solver(page as unknown as Page);
    const failed = assert.rejects(solver.solveRecaptcha({ wait: true }), {
      name: 'RecaptchaNotFoundError', message: /checkbox/i,
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(isVisible.mock.callCount(), 2);
    assert.equal(checkbox.click.mock.callCount(), 0);
    assert.deepEqual(page.eventNames(), []);
    await failed;
  });

  for (const state of ['no challenge', 'a pending check']) {
    test(`bounds the wait after a checkbox click with ${state}`, async t => {
      t.mock.timers.enable({ apis: ['setTimeout'] });
      const { page, solver, box } = setupCheckbox(t);
      box.framesAreAttached = () => true;
      box.framesAreDetached = () => false;
      if (state === 'a pending check') box.anyChallengeIsVisible = () => new Promise(() => {});
      const failed = assert.rejects(solver.solveRecaptcha({ wait: true, waitTimeout: 1 }), {
        name: 'RecaptchaTimeoutError', message: /checkbox/i,
      });
      await new Promise(resolve => setImmediate(resolve));
      t.mock.timers.tick(29_999);
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(page.listenerCount('response'), 1);
      t.mock.timers.tick(1);
      await new Promise(resolve => setImmediate(resolve));
      assert.deepEqual(page.eventNames(), []);
      assert.equal(box.checkbox.click.mock.callCount(), 1);
      await failed;
    });
  }

  test('returns a result received before the first polling interval and removes listeners', async t => {
    const { page, solver } = setupCheckbox(t);
    const result = solver.solveRecaptcha({ wait: false, waitTimeout: 0 });
    await new Promise(resolve => setImmediate(resolve));
    page.emit('response', {
      url: () => 'https://example.invalid/recaptcha/api2/userverify',
      ok: () => true,
      text: async () => '["uvresp","sample_v2_uv_token",1,120]',
    });
    assert.equal(await result, 'sample_v2_uv_token');
    assert.equal(page.listenerCount('response'), 0);
    assert.equal(page.listenerCount('close'), 0);
    solver.close();
  });

  test('clicks an unchecked anchor before its challenge frame is available', async t => {
    const page = createPage();
    let checked = false;
    const response = {
      url: () => 'https://example.invalid/recaptcha/api2/userverify',
      ok: () => true,
      text: async () => '["uvresp","early-anchor-token"]',
    };
    const checkbox = {
      isVisible: async () => true,
      isChecked: async () => checked,
      click: t.mock.fn(async () => {
        checked = true;
        page.emit('response', response);
      }),
    };
    const hidden = { first() { return this; }, isVisible: async () => false };
    const anchor = {
      name: () => 'a-early',
      url: () => 'https://example.invalid/recaptcha/api2/anchor',
      isDetached: () => false,
      getByRole: () => checkbox,
      getByText: () => hidden,
    };
    page.frames = () => [anchor as unknown as Frame];
    const solver = new RecaptchaV2Solver(page as unknown as Page);

    assert.equal(await solver.solveRecaptcha({ wait: true }), 'early-anchor-token');
    assert.equal(checkbox.click.mock.callCount(), 1);
    assert.deepEqual(page.eventNames(), []);
    solver.close();
  });

  test('waits for checkbox interaction after receiving a verification token', async t => {
    const { page, solver, box } = setupCheckbox(t);
    let completeInteraction!: () => void;
    const interaction = new Promise<void>(resolve => { completeInteraction = resolve; });
    box.framesAreAttached = () => true;
    box.framesAreDetached = () => false;
    box.anyChallengeIsVisible = async () => {
      await interaction;
      return true;
    };
    box.challengeIsSolved = async () => true;
    box.checkbox.click.mock.mockImplementation(async () => {
      page.emit('response', {
        url: () => 'https://example.invalid/recaptcha/api2/userverify',
        ok: () => true,
        text: async () => '["uvresp","early-response-token"]',
      });
    });
    let settled = false;
    const pending = solver.solveRecaptcha({ wait: true }).then(token => {
      settled = true;
      return token;
    });

    await new Promise(resolve => setImmediate(resolve));
    assert.equal(settled, false);
    completeInteraction();
    assert.equal(await pending, 'early-response-token');
    solver.close();
  });

  test('a zero frame wait checks once and reports missing frames without polling', async t => {
    const page = createPage();
    const frames = t.mock.method(page, 'frames');
    const solver = new RecaptchaV2Solver(page as unknown as Page);
    await assert.rejects(solver.solveRecaptcha({ wait: true, waitTimeout: 0 }), RecaptchaNotFoundError);
    assert.equal(frames.mock.callCount(), 1);
    assert.deepEqual(page.eventNames(), []);
    solver.close();
  });

  test('a zero frame wait accepts an existing frame and allows a delayed result', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { page, solver, fromFrames } = setupCheckbox(t);
    const pending = solver.solveRecaptcha({ wait: true, waitTimeout: 0 });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(fromFrames.mock.callCount(), 1);
    t.mock.timers.tick(29_999);
    page.emit('response', {
      url: () => 'https://example.invalid/recaptcha/api2/userverify',
      ok: () => true,
      text: async () => '["uvresp","late"]',
    });
    assert.equal(await pending, 'late');
    assert.deepEqual(page.eventNames(), []);
    solver.close();
  });

  for (const scenario of ['no response', 'empty response']) {
    test(`the final result wait times out and removes listeners with ${scenario}`, async t => {
      t.mock.timers.enable({ apis: ['setTimeout'] });
      const { page, solver } = setupCheckbox(t);
      const pending = solver.solveRecaptcha({ wait: true, waitTimeout: 1 });
      await new Promise(resolve => setImmediate(resolve));
      if (scenario === 'empty response') {
        page.emit('response', {
          url: () => 'https://example.invalid/recaptcha/api2/userverify',
          ok: () => true,
          text: async () => '[]',
        });
      }
      t.mock.timers.tick(29_999);
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(page.listenerCount('response'), 1);
      t.mock.timers.tick(1);
      await assert.rejects(pending, { name: 'RecaptchaTimeoutError', message: /verification result/ });
      assert.deepEqual(page.eventNames(), []);
      solver.close();
    });
  }

  test('a response body from a timed-out call cannot complete a later call', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { page, solver, fromFrames } = setupCheckbox(t);
    fromFrames.mock.mockImplementationOnce(async () => { throw new RecaptchaNotFoundError(); });
    let finish!: (text: string) => void;
    const body = new Promise<string>(resolve => { finish = resolve; });
    const first = solver.solveRecaptcha({ wait: true, waitTimeout: 1 });
    page.emit('response', {
      url: () => 'https://example.invalid/recaptcha/api2/userverify',
      ok: () => true,
      text: () => body,
    });
    await new Promise(resolve => setImmediate(resolve));
    t.mock.timers.tick(1000);
    await assert.rejects(first, RecaptchaTimeoutError);
    const second = solver.solveRecaptcha();
    finish('["uvresp","old"]');
    await new Promise(resolve => setImmediate(resolve));
    page.emit('response', {
      url: () => 'https://example.invalid/recaptcha/api2/userverify',
      ok: () => true,
      text: async () => '["uvresp","current"]',
    });
    assert.equal(await second, 'current');
    assert.equal(page.listenerCount('response'), 0);
    solver.close();
  });

  for (const target of ['page', 'solver']) {
    test(`closing the ${target} stops the pending wait without reporting a timeout`, async () => {
      const page = createPage();
      const solver = new RecaptchaV2Solver(page as unknown as Page);
      const pending = solver.solveRecaptcha({ wait: true, waitTimeout: 300 });
      if (target === 'page') page.emit('close');
      else solver.close();
      await assert.rejects(pending, { name: 'RecaptchaSolveError', message: /closed/i });
      assert.deepEqual(page.eventNames(), []);
    });
  }

  test('a page that is already closed cannot start a new wait', async () => {
    const page = createPage(true);
    const solver = new RecaptchaV2Solver(page as unknown as Page);
    await assert.rejects(solver.solveRecaptcha({ wait: true, waitTimeout: 50 }),
      { name: 'RecaptchaSolveError', message: /closed/i });
    assert.equal(page.listenerCount('response'), 0);
    solver.close();
  });

  test('fails fast with RecaptchaConnectionError when bframe shows the fallback connection error', async t => {
    const { page, solver, box } = setupCheckbox(t);
    box.framesAreAttached = () => true;
    box.framesAreDetached = () => false;
    box.connectionErrorIsVisible = async () => true;
    await assert.rejects(solver.solveRecaptcha({ wait: true }), RecaptchaConnectionError);
    assert.equal(box.checkbox.click.mock.callCount(), 0);
    assert.deepEqual(page.eventNames(), []);
    solver.close();
  });

  test('fails fast with RecaptchaRateLimitError when rate limit appears while waiting for a challenge', async t => {
    const { page, solver, box } = setupCheckbox(t);
    box.framesAreAttached = () => true;
    box.framesAreDetached = () => false;
    let checks = 0;
    box.rateLimitIsVisible = async () => ++checks >= 2;
    await assert.rejects(solver.solveRecaptcha({ wait: true }), RecaptchaRateLimitError);
    assert.deepEqual(page.eventNames(), []);
    solver.close();
  });

  test('fails fast with RecaptchaConnectionError when a fallback frame shows the connection error', async () => {
    const locator = (visible: boolean) => ({
      first() { return this; },
      isVisible: async () => visible,
    });
    const fallbackFrame = {
      name: () => 'c-fallback',
      url: () => 'https://www.google.com/recaptcha/api2/fallback?k=test',
      isDetached: () => false,
      getByText: (pattern: RegExp) => locator(pattern.test('无法连接到 reCAPTCHA 服务。')),
    };
    const page = Object.assign(createPage(), { frames: () => [fallbackFrame] });
    const solver = new RecaptchaV2Solver(page as unknown as Page);
    await assert.rejects(solver.solveRecaptcha({ wait: true }), RecaptchaConnectionError);
    assert.deepEqual(page.eventNames(), []);
    solver.close();
  });
});
