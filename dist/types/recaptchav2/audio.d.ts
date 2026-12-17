export type AudioTranscriber = (audioBuffer: Buffer, language: string) => Promise<string | null>;
/**
 * Transcode an MP3 buffer into 16kHz mono FLAC using ffmpeg.
 */
export declare function convertMp3ToFlac(mp3Buffer: Buffer, ffmpegPath?: string, signal?: AbortSignal): Promise<Buffer>;
/**
 * Transcribe FLAC audio using the Google Speech Recognition API (matching Python speech_recognition).
 */
export declare function transcribeWithGoogle(flacBuffer: Buffer, language?: string, apiKey?: string | undefined, signal?: AbortSignal): Promise<string | null>;
