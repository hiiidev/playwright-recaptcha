import { setTimeout as delay } from 'node:timers/promises';
import type { Page, Response, APIResponse } from 'playwright';
import {
  CapSolverError,
  RecaptchaError,
  RecaptchaNotFoundError,
  RecaptchaRateLimitError,
  RecaptchaSolveError,
  RecaptchaTimeoutError,
} from '../errors.js';
import { RecaptchaBox } from './recaptcha-box.js';
import {
  OBJECT_TRANSLATIONS,
  ORIGINAL_LANGUAGE_AUDIO,
} from './translations.js';
import {
  convertMp3ToFlac,
  transcribeWithGoogle,
  type AudioTranscriber,
} from './audio.js';

export interface RecaptchaV2Options {
  attempts?: number;
  capsolverApiKey?: string;
  /** Defaults to GOOGLE_SPEECH_API_KEY for the built-in transcriber. */
  googleSpeechApiKey?: string;
  ffmpegPath?: string;
  transcribeAudio?: AudioTranscriber;
}

export interface SolveV2Options {
  attempts?: number;
  wait?: boolean;
  /** Total time limit in milliseconds, including retries. Defaults to 30,000. */
  waitTimeout?: number;
  imageChallenge?: boolean;
}

interface SolveContext {
  signal: AbortSignal;
  payloadResponse: Response | APIResponse | null;
  actionOptions(): { timeout: number; signal: AbortSignal };
  pause(ms?: number): Promise<void>;
  retry(): void;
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
  private googleSpeechApiKey?: string;
  private ffmpegPath: string;
  private customTranscriber?: AudioTranscriber;

  private closed = false;
  private cancel?: () => void;

  constructor(page: Page, options: RecaptchaV2Options = {}) {
    this.page = page;
    this.attempts = options.attempts ?? 5;
    this.capsolverApiKey = options.capsolverApiKey ?? process.env.CAPSOLVER_API_KEY;
    this.googleSpeechApiKey = options.googleSpeechApiKey;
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
    const taskTexts = await recaptchaBox.bframeFrame.locator('div').allInnerTexts();
    if (taskTexts.length === 0) return null;

    const lines = taskTexts[0].split('\n');
    if (lines.length < 2) return null;

    const objectName = lines[1].trim();
    for (const [id, translations] of Object.entries(OBJECT_ID_MAP)) {
      if (translations.includes(objectName)) {
        return id;
      }
    }

    return null;
  }

  private async getCapsolverResponse(
    recaptchaBox: RecaptchaBox,
    image: Response | APIResponse,
    ctx: SolveContext
  ): Promise<{ objects?: number[]; hasObject?: boolean } | null> {
    if (!image.ok()) {
      throw new RecaptchaSolveError(`Image download returned HTTP ${image.status()}.`);
    }
    const taskObject = await this.getTaskObject(recaptchaBox);

    if (taskObject === null) {
      return null;
    }

    const payload = {
      clientKey: this.capsolverApiKey,
      task: {
        type: 'ReCaptchaV2Classification',
        image: (await image.body()).toString('base64'),
        question: taskObject,
      },
    };

    try {
      const response = await this.page.request.post('https://api.capsolver.com/createTask', {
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

    while (changingTiles.size > 0) {
      for (const [index, oldUrl] of Array.from(changingTiles.entries())) {
        const tile = recaptchaBox.tileSelector.nth(index);
        const imageUrl = await tile.locator('img').getAttribute('src', ctx.actionOptions());

        if (oldUrl === imageUrl || !imageUrl) {
          continue;
        }

        changingTiles.set(index, imageUrl);
        const response = await this.page.request.get(imageUrl, ctx.actionOptions());
        const solution = await this.getCapsolverResponse(recaptchaBox, response, ctx);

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
    try {
      const response = await this.page.request.get(audioUrl, ctx.actionOptions());
      if (!response.ok()) {
        throw new RecaptchaSolveError(`Audio download returned HTTP ${response.status()}.`);
      }
      const mp3Buffer = await response.body();
      ctx.signal.throwIfAborted();
      if (this.customTranscriber) {
        return await this.customTranscriber(mp3Buffer, language);
      }
      const flacBuffer = await convertMp3ToFlac(mp3Buffer, this.ffmpegPath, ctx.signal);
      return await transcribeWithGoogle(flacBuffer, language, this.googleSpeechApiKey, ctx.signal);
    } catch (cause) {
      if (cause instanceof RecaptchaError) throw cause;
      throw new RecaptchaSolveError('Audio transcription failed.', { cause });
    }
  }

  private async clickCheckbox(recaptchaBox: RecaptchaBox, ctx: SolveContext): Promise<void> {
    await recaptchaBox.checkbox.click(ctx.actionOptions());

    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
      }

      if (await recaptchaBox.anyChallengeIsVisible()) {
        return;
      }

      await ctx.pause();
    }
  }

  private async getAudioUrl(recaptchaBox: RecaptchaBox, ctx: SolveContext): Promise<string> {
    while (true) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
      }

      if (await recaptchaBox.audioChallengeIsVisible()) {
        const href = await recaptchaBox.audioDownloadButton.getAttribute('href', ctx.actionOptions());
        if (href) {
          return href;
        }
      }

      await ctx.pause();
    }
  }

  private async submitAudioText(
    recaptchaBox: RecaptchaBox,
    text: string,
    ctx: SolveContext
  ): Promise<void> {
    const textbox = recaptchaBox.audioChallengeTextbox;
    await textbox.clear(ctx.actionOptions());
    await textbox.pressSequentially(text, ctx.actionOptions());

    const [userverifyResp] = await Promise.all([
      this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/userverify/, ctx.actionOptions()),
      recaptchaBox.verifyButton.click(ctx.actionOptions()),
    ]);

    const failure = await userverifyResp.finished();
    if (failure) throw new RecaptchaSolveError('Verification response failed.', { cause: failure });

    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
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
  ): Promise<'done' | 'reload'> {
    await recaptchaBox.verifyButton.click(ctx.actionOptions());

    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new RecaptchaRateLimitError();
      }

      if (
        (await recaptchaBox.challengeIsSolved()) ||
        (await recaptchaBox.tryAgainIsVisible())
      ) {
        return 'done';
      }

      if (
        (await recaptchaBox.checkNewImagesIsVisible()) ||
        (await recaptchaBox.selectAllMatchingIsVisible())
      ) {
        return 'reload';
      }

      await ctx.pause();
    }
    return 'done';
  }

  private async solveImageChallenge(recaptchaBox: RecaptchaBox, ctx: SolveContext): Promise<void> {
    while (recaptchaBox.framesAreAttached()) {
      if (!ctx.payloadResponse) {
        const image = recaptchaBox.imageChallenge.locator('img').first();
        const imageUrl = await image.getAttribute('src', ctx.actionOptions());
        if (imageUrl) {
          ctx.payloadResponse = await this.page.request.get(imageUrl, ctx.actionOptions());
        }
      }

      if (!ctx.payloadResponse) {
        await ctx.pause();
        continue;
      }

      const solution = await this.getCapsolverResponse(recaptchaBox, ctx.payloadResponse, ctx);
      if (!solution?.objects?.length) {
        ctx.payloadResponse = null;
        ctx.retry();
        await Promise.all([
          this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/reload/, ctx.actionOptions()),
          recaptchaBox.newChallengeButton.click(ctx.actionOptions()),
        ]);

        while (ctx.payloadResponse === null) {
          if (await recaptchaBox.rateLimitIsVisible()) {
            throw new RecaptchaRateLimitError();
          }
          await ctx.pause();
        }
        continue;
      }

      await this.solveTiles(recaptchaBox, solution.objects, ctx);
      ctx.payloadResponse = null;

      let button = recaptchaBox.skipButton.or(recaptchaBox.nextButton);
      if (await button.isHidden()) {
        const result = await this.submitTileAnswers(recaptchaBox, ctx);
        if (result === 'done') return;
        button = recaptchaBox.newChallengeButton;
      }

      ctx.retry();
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

    while (true) {
      const url = await this.getAudioUrl(recaptchaBox, ctx);
      const text = await this.transcribeAudio(url, language, ctx);

      if (text !== null) {
        return this.submitAudioText(recaptchaBox, text, ctx);
      }

      ctx.retry();
      await Promise.all([
        this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/reload/, ctx.actionOptions()),
        recaptchaBox.newChallengeButton.click(ctx.actionOptions()),
      ]);

      while (url === (await this.getAudioUrl(recaptchaBox, ctx))) {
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
    const timeout = options.waitTimeout ?? 30_000;
    let attempts = options.attempts ?? this.attempts;
    if (options.imageChallenge && !this.capsolverApiKey) {
      throw new CapSolverError(
        'You must provide a CapSolver API key to solve image challenges.'
      );
    }
    if (!Number.isInteger(attempts) || attempts < 1) throw new RecaptchaSolveError();
    if (!Number.isFinite(timeout) || timeout <= 0) throw new RecaptchaTimeoutError();

    const deadline = Date.now() + timeout;
    const controller = new AbortController();
    const { signal } = controller;
    const ctx: SolveContext = {
      signal,
      payloadResponse: null,
      actionOptions() {
        signal.throwIfAborted();
        const remaining = deadline - Date.now();
        if (remaining <= 0) throw new RecaptchaTimeoutError();
        return { timeout: remaining, signal };
      },
      pause: (ms = 250) => delay(ms, undefined, { signal }),
      retry() {
        if (--attempts === 0) throw new RecaptchaSolveError();
      },
    };

    // Listeners belong to one call, including any response bodies still being read.
    const result = new Promise<string>((resolve, reject) => {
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
          const token = /"uvresp","(.*?)"/.exec(text)?.[1];
          if (token) resolve(token);
        } catch (cause) {
          reject(new RecaptchaSolveError('Verification response failed.', { cause }));
        }
      };
      const onClose = () => reject(new RecaptchaSolveError('The page or solver has been closed.'));
      const timer = setTimeout(() => reject(new RecaptchaTimeoutError()), timeout);
      this.cancel = onClose;
      this.page.on('response', onResponse);
      this.page.on('close', onClose);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        this.page.off('response', onResponse);
        this.page.off('close', onClose);
        this.cancel = undefined;
      }, { once: true });

      this.solve(options, ctx).catch(reject);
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

  private async solve({ wait, imageChallenge }: SolveV2Options, ctx: SolveContext): Promise<void> {
    let recaptchaBox: RecaptchaBox;

    while (true) {
      try {
        recaptchaBox = await RecaptchaBox.fromFrames(this.page.frames());
        break;
      } catch (err) {
        if (!wait || !(err instanceof RecaptchaNotFoundError)) throw err;
        await ctx.pause();
      }
    }

    if (await recaptchaBox.rateLimitIsVisible()) {
      throw new RecaptchaRateLimitError();
    }

    if (await recaptchaBox.checkbox.isVisible()) {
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

    while (!(await recaptchaBox.anyChallengeIsVisible())) {
      await ctx.pause();
    }

    if (imageChallenge && (await recaptchaBox.imageChallengeButton.isVisible())) {
      await recaptchaBox.imageChallengeButton.click(ctx.actionOptions());
    } else if (!imageChallenge && (await recaptchaBox.audioChallengeButton.isVisible())) {
      await recaptchaBox.audioChallengeButton.click(ctx.actionOptions());
    }

    while (true) {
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

      ctx.retry();
    }
  }
}
