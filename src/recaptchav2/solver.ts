import { setTimeout as delay } from 'node:timers/promises';
import type { Frame, Locator, Page, Response, APIResponse } from 'playwright';
import {
  CapSolverError,
  RecaptchaConnectionError,
  RecaptchaError,
  RecaptchaNotFoundError,
  RecaptchaRateLimitError,
  RecaptchaSolveError,
  RecaptchaTimeoutError,
} from '../errors.js';
import { RecaptchaBox } from './recaptcha-box.js';
import {
  ELEMENT_TRANSLATIONS,
  OBJECT_TRANSLATIONS,
  ORIGINAL_LANGUAGE_AUDIO,
  getTranslationsPattern,
} from './translations.js';
import {
  convertMp3ToFlac,
  transcribeWithGoogle,
  type AudioTranscriber,
} from './audio.js';

export interface RecaptchaV2Options {
  attempts?: number;
  capsolverApiKey?: string;
  ffmpegPath?: string;
  transcribeAudio?: AudioTranscriber;
}

export interface SolveV2Options {
  attempts?: number;
  wait?: boolean;
  /** Frame wait only. Zero checks once. Values up to 1000 are seconds, larger values are milliseconds. Defaults to 30 seconds. */
  waitTimeout?: number;
  imageChallenge?: boolean;
}

interface SolveContext {
  signal: AbortSignal;
  payloadResponse: Response | null;
  reloadSeen: boolean;
  timer?: NodeJS.Timeout;
  startTimer(ms: number, message?: string): void;
  actionOptions(): { signal: AbortSignal };
  pause(ms?: number): Promise<void>;
}

const OBJECT_ID_MAP: Record<string, readonly string[]> = {
  '/m/0pg52': OBJECT_TRANSLATIONS.taxis,
  '/m/01bjv': OBJECT_TRANSLATIONS.bus,
  '/m/04_sv': OBJECT_TRANSLATIONS.motorcycles,
  '/m/013xlm': OBJECT_TRANSLATIONS.tractors,
  '/m/01jk_4': OBJECT_TRANSLATIONS.chimneys,
  '/m/014xcs': OBJECT_TRANSLATIONS.crosswalks,
  '/m/015qff': OBJECT_TRANSLATIONS.traffic_lights,
  '/m/0199g': OBJECT_TRANSLATIONS.bicycles,
  '/m/015qbp': OBJECT_TRANSLATIONS.parking_meters,
  '/m/0k4j': OBJECT_TRANSLATIONS.cars,
  '/m/015kr': OBJECT_TRANSLATIONS.bridges,
  '/m/019jd': OBJECT_TRANSLATIONS.boats,
  '/m/0cdl1': OBJECT_TRANSLATIONS.palm_trees,
  '/m/09d_r': OBJECT_TRANSLATIONS.mountains_or_hills,
  '/m/01pns0': OBJECT_TRANSLATIONS.fire_hydrant,
  '/m/01lynh': OBJECT_TRANSLATIONS.stairs,
};

export class RecaptchaV2Solver {
  private page: Page;
  private attempts: number;
  private capsolverApiKey?: string;
  private ffmpegPath: string;
  private customTranscriber?: AudioTranscriber;

  private closed = false;
  private cancel?: () => void;

  constructor(page: Page, options: RecaptchaV2Options = {}) {
    this.page = page;
    this.attempts = options.attempts ?? 5;
    this.capsolverApiKey = options.capsolverApiKey ?? process.env.CAPSOLVER_API_KEY;
    this.ffmpegPath = options.ffmpegPath ?? 'ffmpeg';
    this.customTranscriber = options.transcribeAudio;
  }

  public close(): void {
    this.closed = true;
    this.cancel?.();
  }

  public async [Symbol.asyncDispose](): Promise<void> {
    this.close();
  }

  private async getTaskObject(recaptchaBox: RecaptchaBox): Promise<string | null> {
    const descTexts = await recaptchaBox.bframeFrame
      .locator(
        '.rc-imageselect-desc-wrapper strong, .rc-imageselect-desc strong, .rc-imageselect-desc-no-canonical strong'
      )
      .allInnerTexts();
    let objectName = descTexts[0]?.trim();

    if (!objectName) {
      const taskTexts = await recaptchaBox.bframeFrame.locator('div').allInnerTexts();
      if (taskTexts.length === 0) return null;

      const lines = taskTexts[0].split('\n');
      if (lines.length < 2) return null;
      objectName = lines[1].trim();
    }

    for (const [id, translations] of Object.entries(OBJECT_ID_MAP)) {
      if (translations.includes(objectName)) {
        return id;
      }
    }

    return null;
  }

  private async download(
    source: string | Response,
    kind: 'Image' | 'Audio',
    ctx: SolveContext
  ): Promise<Buffer> {
    let owned: APIResponse | undefined;
    try {
      let response: Response | APIResponse;
      if (typeof source === 'string') {
        owned = await this.page.request.get(source, ctx.actionOptions());
        response = owned;
      } else {
        response = source;
      }
      if (!response.ok()) {
        throw new RecaptchaSolveError(`${kind} download returned HTTP ${response.status()}.`);
      }
      return await response.body();
    } catch (cause) {
      if (cause instanceof RecaptchaError) throw cause;
      throw new RecaptchaSolveError(`${kind} download failed.`, { cause });
    } finally {
      await owned?.dispose();
    }
  }

  private async getCapsolverResponse(
    recaptchaBox: RecaptchaBox,
    image: string | Response,
    ctx: SolveContext
  ): Promise<{ objects?: number[]; hasObject?: boolean } | null> {
    const imageBuffer = await this.download(image, 'Image', ctx);
    ctx.signal.throwIfAborted();
    const taskObject = await this.getTaskObject(recaptchaBox);

    if (taskObject === null) {
      return null;
    }

    const payload = {
      clientKey: this.capsolverApiKey,
      task: {
        type: 'ReCaptchaV2Classification',
        image: imageBuffer.toString('base64'),
        question: taskObject,
      },
    };

    let response: APIResponse | undefined;
    try {
      response = await this.page.request.post('https://api.capsolver.com/createTask', {
        data: payload,
        ...ctx.actionOptions(),
      });
      if (!response.ok()) {
        throw new CapSolverError(`CapSolver returned HTTP ${response.status()}.`);
      }
      const data = await response.json();
      if (data?.errorId !== 0) {
        throw new CapSolverError(data?.errorDescription);
      }
      const { objects, hasObject } = data.solution ?? {};
      if (
        (objects === undefined && hasObject === undefined) ||
        (objects !== undefined && (!Array.isArray(objects) ||
          !objects.every(index => Number.isInteger(index) && index >= 0))) ||
        (hasObject !== undefined && typeof hasObject !== 'boolean')
      ) {
        throw new CapSolverError('CapSolver returned an invalid solution.');
      }
      return { objects, hasObject };
    } catch (cause) {
      if (cause instanceof RecaptchaError) throw cause;
      throw new CapSolverError('CapSolver request failed.', { cause });
    } finally {
      await response?.dispose();
    }
  }

  private async solveTiles(
    recaptchaBox: RecaptchaBox,
    indexes: number[],
    ctx: SolveContext
  ): Promise<void> {
    const changingTiles = new Map<number, string>();
    const styleScript = `(element) => {
      element.style = "";
      element.className = "rc-imageselect-tile";
    }`;

    for (const index of indexes) {
      const tile = recaptchaBox.tileSelector.nth(index);
      await tile.click(ctx.actionOptions());

      const className = await tile.getAttribute('class', ctx.actionOptions());
      if (!className || !className.includes('rc-imageselect-dynamic-selected')) {
        continue;
      }

      const src = await tile.locator('img').getAttribute('src', ctx.actionOptions());
      if (src) {
        changingTiles.set(index, src);
        await tile.evaluate(styleScript);
      }
    }

    const startedAt = Date.now();
    while (changingTiles.size > 0 && Date.now() - startedAt < 60_000) {
      for (const [index, oldUrl] of Array.from(changingTiles.entries())) {
        const tile = recaptchaBox.tileSelector.nth(index);
        const imageUrl = await tile.locator('img').getAttribute('src', ctx.actionOptions());

        if (oldUrl === imageUrl || !imageUrl) {
          continue;
        }

        changingTiles.set(index, imageUrl);
        const solution = await this.getCapsolverResponse(recaptchaBox, imageUrl, ctx);

        if (!solution?.hasObject) {
          changingTiles.delete(index);
          continue;
        }

        await tile.click(ctx.actionOptions());
        await tile.evaluate(styleScript);
      }

      await ctx.pause();
    }
  }

  private async transcribeAudio(
    audioUrl: string,
    language: string,
    ctx: SolveContext
  ): Promise<string | null> {
    const mp3Buffer = await this.download(audioUrl, 'Audio', ctx);
    ctx.signal.throwIfAborted();
    try {
      if (this.customTranscriber) {
        return await this.customTranscriber(mp3Buffer, language);
      }
      const flacBuffer = await convertMp3ToFlac(mp3Buffer, this.ffmpegPath, ctx.signal);
      return await transcribeWithGoogle(flacBuffer, language, undefined, ctx.signal);
    } catch (cause) {
      if (cause instanceof RecaptchaError) throw cause;
      throw new RecaptchaSolveError('Audio transcription failed.', { cause });
    }
  }

  private async waitForChallengeOrSolved(
    recaptchaBox: RecaptchaBox,
    ctx: SolveContext,
    canRetryClick: boolean,
    checkboxVisible = true
  ): Promise<void> {
    let lastClickAt = Date.now();
    let retried = false;

    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
      }

      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new RecaptchaConnectionError();
      }

      if (await recaptchaBox.anyChallengeIsVisible()) {
        return;
      }

      if (!checkboxVisible && !canRetryClick) {
        throw new RecaptchaNotFoundError('Neither the checkbox nor a challenge is visible.');
      }

      if (await recaptchaBox.challengeIsSolved()) {
        return;
      }

      if (
        canRetryClick &&
        !retried &&
        !ctx.reloadSeen &&
        Date.now() - lastClickAt >= 5_000 &&
        (await recaptchaBox.checkbox.isVisible().catch(() => false)) &&
        !(await recaptchaBox.checkbox.isChecked().catch(() => false))
      ) {
        retried = true;
        lastClickAt = Date.now();
        await recaptchaBox.checkbox.click(ctx.actionOptions());
        continue;
      }

      await ctx.pause();
    }
  }

  private async clickCheckbox(recaptchaBox: RecaptchaBox, ctx: SolveContext): Promise<void> {
    ctx.reloadSeen = false;
    await recaptchaBox.checkbox.click(ctx.actionOptions());
    await this.waitForChallengeOrSolved(recaptchaBox, ctx, true, true);
  }

  private async getAudioUrl(recaptchaBox: RecaptchaBox, ctx: SolveContext): Promise<string | null> {
    const startedAt = Date.now();
    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
      }

      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new RecaptchaConnectionError();
      }

      if (await recaptchaBox.audioChallengeIsVisible()) {
        const href = await recaptchaBox.audioDownloadButton.getAttribute('href', ctx.actionOptions());
        if (href) {
          return href;
        }
      }

      if (Date.now() - startedAt >= 30_000) {
        throw new RecaptchaTimeoutError('Timed out waiting for the audio challenge.');
      }

      await ctx.pause();
    }
    return null;
  }

  private async submitAudioText(
    recaptchaBox: RecaptchaBox,
    text: string,
    ctx: SolveContext
  ): Promise<void> {
    const textbox = recaptchaBox.audioChallengeTextbox;
    await textbox.fill('', ctx.actionOptions());
    await textbox.type(text, ctx.actionOptions());

    const [userverifyResp] = await Promise.all([
      this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/userverify/, ctx.actionOptions()),
      textbox.press('Enter', ctx.actionOptions()),
    ]);

    const failure = await userverifyResp.finished();
    if (failure) throw new RecaptchaSolveError('Verification response failed.', { cause: failure });

    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
      }

      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new RecaptchaConnectionError();
      }

      if (
        !(await recaptchaBox.audioChallengeIsVisible()) ||
        (await recaptchaBox.solveFailureIsVisible()) ||
        (await recaptchaBox.challengeIsSolved())
      ) {
        return;
      }

      await ctx.pause();
    }
  }

  private async submitTileAnswers(
    recaptchaBox: RecaptchaBox,
    ctx: SolveContext
  ): Promise<void> {
    await recaptchaBox.verifyButton.click(ctx.actionOptions());

    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
      }

      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new RecaptchaConnectionError();
      }

      if (
        (await recaptchaBox.challengeIsSolved()) ||
        (await recaptchaBox.tryAgainIsVisible())
      ) {
        return;
      }

      if (
        (await recaptchaBox.checkNewImagesIsVisible()) ||
        (await recaptchaBox.selectAllMatchingIsVisible())
      ) {
        await Promise.all([
          this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/payload/, ctx.actionOptions()),
          recaptchaBox.newChallengeButton.click(ctx.actionOptions()),
        ]);
        return;
      }

      await ctx.pause();
    }
  }

  private async solveImageChallenge(recaptchaBox: RecaptchaBox, ctx: SolveContext): Promise<void> {
    while (recaptchaBox.framesAreAttached()) {
      const image = ctx.payloadResponse ??
        await recaptchaBox.imageChallenge.locator('img').first().getAttribute('src', ctx.actionOptions());
      if (!image) {
        if (await recaptchaBox.rateLimitIsVisible()) {
          throw new RecaptchaRateLimitError();
        }
        if (await recaptchaBox.connectionErrorIsVisible()) {
          throw new RecaptchaConnectionError();
        }
        await ctx.pause();
        continue;
      }

      const solution = await this.getCapsolverResponse(recaptchaBox, image, ctx);
      if (!solution?.objects?.length) {
        ctx.payloadResponse = null;
        await Promise.all([
          this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/reload/, ctx.actionOptions()),
          recaptchaBox.newChallengeButton.click(ctx.actionOptions()),
        ]);

        const payloadStartedAt = Date.now();
        while (ctx.payloadResponse === null) {
          if (recaptchaBox.framesAreDetached()) {
            return;
          }
          if (await recaptchaBox.rateLimitIsVisible()) {
            throw new RecaptchaRateLimitError();
          }
          if (await recaptchaBox.connectionErrorIsVisible()) {
            throw new RecaptchaConnectionError();
          }
          if (Date.now() - payloadStartedAt >= 30_000) {
            throw new RecaptchaTimeoutError('Timed out waiting for the image challenge payload.');
          }
          await ctx.pause();
        }
        continue;
      }

      await this.solveTiles(recaptchaBox, solution.objects, ctx);
      ctx.payloadResponse = null;

      const button = recaptchaBox.skipButton.or(recaptchaBox.nextButton);
      if (await button.isHidden()) {
        return this.submitTileAnswers(recaptchaBox, ctx);
      }

      await Promise.all([
        this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/payload/, ctx.actionOptions()),
        button.click(ctx.actionOptions()),
      ]);
    }
  }

  private async solveAudioChallenge(recaptchaBox: RecaptchaBox, ctx: SolveContext): Promise<void> {
    const parsedUrl = new URL(recaptchaBox.anchorFrame.url());
    let language = parsedUrl.searchParams.get('hl') || 'en-US';

    if (!(ORIGINAL_LANGUAGE_AUDIO as readonly string[]).includes(language)) {
      language = 'en-US';
    }

    while (recaptchaBox.framesAreAttached()) {
      const url = await this.getAudioUrl(recaptchaBox, ctx);
      if (url === null) return;
      const text = await this.transcribeAudio(url, language, ctx);

      if (text !== null) {
        return this.submitAudioText(recaptchaBox, text, ctx);
      }

      await Promise.all([
        this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/reload/, ctx.actionOptions()),
        recaptchaBox.newChallengeButton.click(ctx.actionOptions()),
      ]);

      const reloadStartedAt = Date.now();
      while (recaptchaBox.framesAreAttached()) {
        const nextUrl = await this.getAudioUrl(recaptchaBox, ctx);
        if (nextUrl === null) return;
        if (nextUrl !== url) break;
        if (Date.now() - reloadStartedAt >= 30_000) {
          throw new RecaptchaTimeoutError('Timed out waiting for a new audio challenge.');
        }
        await ctx.pause();
      }
    }
  }

  public async recaptchaIsVisible(): Promise<boolean> {
    try {
      await RecaptchaBox.fromFrames(this.page.frames());
      return true;
    } catch (err) {
      if (err instanceof RecaptchaNotFoundError) {
        return false;
      }
      throw err;
    }
  }

  public async solveRecaptcha(options: SolveV2Options = {}): Promise<string> {
    if (this.closed || this.page.isClosed()) {
      throw new RecaptchaSolveError('The page or solver has been closed.');
    }
    const waitTimeout = options.waitTimeout ?? 30;
    const attempts = options.attempts ?? this.attempts;
    if (options.imageChallenge && !this.capsolverApiKey) {
      throw new CapSolverError(
        'You must provide a CapSolver API key to solve image challenges.'
      );
    }
    if (!Number.isInteger(attempts) || attempts < 1) throw new RecaptchaSolveError();
    if (options.wait && (!Number.isFinite(waitTimeout) || waitTimeout < 0)) {
      throw new RecaptchaTimeoutError();
    }

    const controller = new AbortController();
    const { signal } = controller;

    // Listeners belong to one call, including any response bodies still being read.
    const result = new Promise<string>((resolve, reject) => {
      let interactionComplete = false;
      let token: string | undefined;
      const ctx: SolveContext = {
        signal,
        payloadResponse: null,
        reloadSeen: false,
        startTimer(ms, message) {
          clearTimeout(ctx.timer);
          ctx.timer = setTimeout(() => reject(new RecaptchaTimeoutError(message)), ms);
        },
        actionOptions() {
          signal.throwIfAborted();
          return { signal };
        },
        pause: (ms = 250) => delay(ms, undefined, { signal }),
      };
      const onRequest = (request: { url(): string }) => {
        if (/\/recaptcha\/(api2|enterprise)\/reload/.test(request.url())) {
          ctx.reloadSeen = true;
        }
      };
      const onResponse = async (response: Response) => {
        const url = response.url();
        if (/\/recaptcha\/(api2|enterprise)\/payload/.test(url)) {
          ctx.payloadResponse ??= response;
          return;
        }
        if (!/\/recaptcha\/(api2|enterprise)\/userverify/.test(url)) return;
        if (!response.ok()) {
          reject(new RecaptchaSolveError(`Verification returned HTTP ${response.status()}.`));
          return;
        }
        try {
          const text = await response.text();
          token = /"uvresp","(.*?)"/.exec(text)?.[1] || undefined;
          if (interactionComplete && token) resolve(token);
        } catch (cause) {
          reject(new RecaptchaSolveError('Verification response failed.', { cause }));
        }
      };
      const onClose = () => reject(new RecaptchaSolveError('The page or solver has been closed.'));
      if (options.wait && waitTimeout > 0) {
        const timeoutMs = waitTimeout <= 1000 ? waitTimeout * 1000 : waitTimeout;
        ctx.startTimer(timeoutMs);
      }
      this.cancel = onClose;
      this.page.on('request', onRequest);
      this.page.on('response', onResponse);
      this.page.on('close', onClose);
      signal.addEventListener('abort', () => {
        clearTimeout(ctx.timer);
        this.page.off('request', onRequest);
        this.page.off('response', onResponse);
        this.page.off('close', onClose);
        this.cancel = undefined;
      }, { once: true });

      this.solve(options.imageChallenge ?? false, attempts, ctx).then(async () => {
        // The page may finish before the final response body has been read.
        if (signal.aborted) return;
        interactionComplete = true;
        if (token) {
          resolve(token);
          return;
        }
        ctx.startTimer(30_000, 'Timed out waiting for the verification result.');
        if (typeof this.page.locator !== 'function') return;
        const deadline = Date.now() + 3_000;
        while (!signal.aborted && !token && Date.now() < deadline) {
          const value = await this.page
            .locator('textarea[name="g-recaptcha-response"]')
            .first()
            .inputValue({ timeout: 500 })
            .catch(() => '');
          if (value) {
            resolve(value);
            return;
          }
          await ctx.pause().catch(() => {});
        }
      }, reject);
    });

    try {
      return await result;
    } catch (cause) {
      const error = cause instanceof RecaptchaError ? cause.cause : cause;
      if (error instanceof Error && error.name === 'TimeoutError') {
        throw new RecaptchaTimeoutError(undefined, { cause: error });
      }
      throw cause;
    } finally {
      controller.abort();
    }
  }

  private async solve(imageChallenge: boolean, attempts: number, ctx: SolveContext): Promise<void> {
    let recaptchaBox: RecaptchaBox;
    let clickedAnchor: Frame | undefined;
    let clickedCheckbox: Locator | undefined;

    while (true) {
      const frames = this.page.frames();
      const candidateFrames = clickedAnchor
        ? frames.filter(
            (frame) =>
              frame === clickedAnchor ||
              !/\/recaptcha\/(api2|enterprise)\/anchor/.test(frame.url())
          )
        : frames;
      try {
        recaptchaBox = await RecaptchaBox.fromFrames(candidateFrames);
        break;
      } catch (err) {
        if (!(err instanceof RecaptchaNotFoundError)) throw err;
        for (const frame of candidateFrames) {
          if (
            /\/recaptcha\/(api2|enterprise)\/(anchor|bframe|fallback)/.test(frame.url()) &&
            (await RecaptchaBox.frameHasConnectionError(frame))
          ) {
            throw new RecaptchaConnectionError();
          }
        }
        if (!clickedAnchor) {
          for (const frame of frames) {
            if (!/\/recaptcha\/(api2|enterprise)\/anchor/.test(frame.url()) || frame.isDetached()) {
              continue;
            }
            const checkbox = frame.getByRole('checkbox', {
              name: getTranslationsPattern(ELEMENT_TRANSLATIONS.im_not_a_robot),
            });
            if (
              (await checkbox.isVisible().catch(() => false)) &&
              !(await checkbox.isChecked().catch(() => false))
            ) {
              ctx.reloadSeen = false;
              ctx.startTimer(30_000, 'Timed out waiting for the checkbox or challenge.');
              await checkbox.click(ctx.actionOptions());
              clickedAnchor = frame;
              clickedCheckbox = checkbox;
              break;
            }
          }
        }
        if (
          clickedAnchor &&
          (clickedAnchor.isDetached() || (await clickedCheckbox!.isChecked().catch(() => false)))
        ) {
          return;
        }
        if (!ctx.timer) throw err;
        await ctx.pause();
      }
    }
    ctx.signal.throwIfAborted();
    if (!clickedAnchor) {
      ctx.startTimer(30_000, 'Timed out waiting for the checkbox or challenge.');
    }

    if (await recaptchaBox.rateLimitIsVisible()) {
      throw new RecaptchaRateLimitError();
    }

    if (await recaptchaBox.connectionErrorIsVisible()) {
      throw new RecaptchaConnectionError();
    }

    const checkboxVisible = await recaptchaBox.checkbox.isVisible();
    if (!clickedAnchor && checkboxVisible) {
      const clickTimestamp = Date.now();
      await this.clickCheckbox(recaptchaBox, ctx);

      if (
        recaptchaBox.framesAreDetached() ||
        !(await recaptchaBox.anyChallengeIsVisible()) ||
        (await recaptchaBox.challengeIsSolved())
      ) {
        return;
      }

      const elapsed = Date.now() - clickTimestamp;
      const timeToWait = Math.max(1000 - elapsed, 0);
      if (timeToWait > 0) {
        await ctx.pause(timeToWait);
      }
    }

    await this.waitForChallengeOrSolved(recaptchaBox, ctx, Boolean(clickedAnchor), checkboxVisible);
    clearTimeout(ctx.timer);

    if (imageChallenge && (await recaptchaBox.imageChallengeButton.isVisible())) {
      await recaptchaBox.imageChallengeButton.click(ctx.actionOptions());
    } else if (!imageChallenge && (await recaptchaBox.audioChallengeButton.isVisible())) {
      await recaptchaBox.audioChallengeButton.click(ctx.actionOptions());
    }

    for (let remaining = attempts; remaining > 0; remaining--) {
      if (imageChallenge) {
        await this.solveImageChallenge(recaptchaBox, ctx);
      } else {
        await this.solveAudioChallenge(recaptchaBox, ctx);
      }

      if (
        recaptchaBox.framesAreDetached() ||
        !(await recaptchaBox.anyChallengeIsVisible()) ||
        (await recaptchaBox.challengeIsSolved())
      ) {
        return;
      }
    }
    throw new RecaptchaSolveError();
  }
}
