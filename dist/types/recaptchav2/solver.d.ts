import type { Page } from 'playwright';
import { type AudioTranscriber } from './audio.js';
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
export declare class RecaptchaV2Solver {
    private page;
    private attempts;
    private capsolverApiKey?;
    private ffmpegPath;
    private customTranscriber?;
    private closed;
    private cancel?;
    constructor(page: Page, options?: RecaptchaV2Options);
    close(): void;
    [Symbol.asyncDispose](): Promise<void>;
    private getTaskObject;
    private download;
    private getCapsolverResponse;
    private solveTiles;
    private transcribeAudio;
    private waitForChallengeOrSolved;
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
