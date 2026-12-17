import { spawn } from 'child_process';
import { RecaptchaSolveError } from '../errors.js';

export type AudioTranscriber = (audioBuffer: Buffer, language: string) => Promise<string | null>;

/**
 * Transcode an MP3 buffer into 16kHz mono FLAC using ffmpeg.
 */
export async function convertMp3ToFlac(
  mp3Buffer: Buffer,
  ffmpegPath: string = 'ffmpeg',
  signal?: AbortSignal
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath, [
      '-y',
      '-i', 'pipe:0',
      '-ar', '16000',
      '-ac', '1',
      '-f', 'flac',
      'pipe:1'
    ], { signal });

    const chunks: Buffer[] = [];
    const errors: Buffer[] = [];

    proc.stdout.on('data', (data: Buffer) => {
      chunks.push(data);
    });

    proc.stderr.on('data', (data: Buffer) => {
      errors.push(data);
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve(Buffer.concat(chunks));
      } else {
        const errMsg = Buffer.concat(errors).toString('utf-8');
        reject(new Error(`FFmpeg exited with code ${code}: ${errMsg}`));
      }
    });

    proc.on('error', reject);
    proc.stdin.on('error', reject);
    proc.stdin.end(mp3Buffer);
  });
}

/**
 * Transcribe FLAC audio using the Google Speech Recognition API (matching Python speech_recognition).
 */
export async function transcribeWithGoogle(
  flacBuffer: Buffer,
  language: string = 'en-US',
  apiKey = process.env.GOOGLE_SPEECH_API_KEY,
  signal?: AbortSignal
): Promise<string | null> {
  if (!apiKey) {
    throw new RecaptchaSolveError('Provide a Google Speech API key or set GOOGLE_SPEECH_API_KEY.');
  }

  const url = `https://www.google.com/speech-api/v2/recognize?client=chromium&lang=${encodeURIComponent(
    language
  )}&key=${encodeURIComponent(apiKey)}&pFilter=0`;

  const res = await fetch(url, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'audio/x-flac; rate=16000',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
    body: new Uint8Array(flacBuffer),
  });

  if (!res.ok) {
    throw new RecaptchaSolveError(`Google Speech API returned HTTP ${res.status}.`);
  }

  const invalidResponse = 'Google Speech API returned an invalid response.';
  const responseText = (await res.text()).trim();
  for (const line of responseText.split(/\n\s*/)) {
    let data;
    try {
      data = JSON.parse(line);
    } catch (cause) {
      throw new RecaptchaSolveError(invalidResponse, { cause });
    }

    if (!Array.isArray(data?.result)) throw new RecaptchaSolveError(invalidResponse);
    if (data.result.length === 0) continue;

    const alternatives = data.result[0]?.alternative;
    if (!Array.isArray(alternatives)) throw new RecaptchaSolveError(invalidResponse);
    if (alternatives.length === 0) continue;

    const transcript = alternatives[0]?.transcript;
    if (typeof transcript !== 'string') throw new RecaptchaSolveError(invalidResponse);
    if (transcript) return transcript;
  }

  return null;
}
