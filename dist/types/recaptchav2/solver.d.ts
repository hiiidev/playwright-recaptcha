import type { Page } from 'playwright';
import { type AudioTranscriber } from './audio.js';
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
export declare class RecaptchaV2Solver {
    private page;
    private attempts;
    private capsolverApiKey?;
    private googleSpeechApiKey?;
    private ffmpegPath;
    private customTranscriber?;
    private closed;
    private cancel?;
    constructor(page: Page, options?: RecaptchaV2Options);
    close(): void;
    [Symbol.asyncDispose](): Promise<void>;
    private getTaskObject;
    private getCapsolverResponse;
    private solveTiles;
    private transcribeAudio;
    private clickCheckbox;
    private getAudioUrl;
    private submitAudioText;
    private submitTileAnswers;
    private solveImageChallenge;
    private solveAudioChallenge;
    recaptchaIsVisible(): Promise<boolean>;
    solveRecaptcha(options?: SolveV2Options): Promise<string>;
    private solve;
}
