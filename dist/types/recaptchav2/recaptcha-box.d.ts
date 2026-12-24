import type { Frame, Locator } from 'playwright';
export declare class RecaptchaBox {
    readonly anchorFrame: Frame;
    readonly bframeFrame: Frame;
    constructor(anchorFrame: Frame, bframeFrame: Frame);
    /**
     * Get the reCAPTCHA anchor and bframe frame pairs.
     */
    static getRecaptchaFramePairs(frames: Frame[]): [Frame, Frame][];
    /**
     * Create a reCAPTCHA box using a list of frames.
     */
    static fromFrames(frames: Frame[]): Promise<RecaptchaBox>;
    get checkbox(): Locator;
    get audioChallengeButton(): Locator;
    get imageChallengeButton(): Locator;
    get newChallengeButton(): Locator;
    get audioDownloadButton(): Locator;
    get audioChallengeTextbox(): Locator;
    get skipButton(): Locator;
    get nextButton(): Locator;
    get verifyButton(): Locator;
    get tileSelector(): Locator;
    get imageChallenge(): Locator;
    framesAreAttached(): boolean;
    framesAreDetached(): boolean;
    static frameHasConnectionError(frame: Frame): Promise<boolean>;
    rateLimitIsVisible(): Promise<boolean>;
    connectionErrorIsVisible(): Promise<boolean>;
    solveFailureIsVisible(): Promise<boolean>;
    imageChallengeIsVisible(): Promise<boolean>;
    audioChallengeIsVisible(): Promise<boolean>;
    anyChallengeIsVisible(): Promise<boolean>;
    tryAgainIsVisible(): Promise<boolean>;
    checkNewImagesIsVisible(): Promise<boolean>;
    selectAllMatchingIsVisible(): Promise<boolean>;
    challengeIsSolved(): Promise<boolean>;
}
