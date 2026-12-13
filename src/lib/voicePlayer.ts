import {
  PRATIK_VOICE_IDENTITY,
  type VoiceDeliveryContextId,
  type VoiceStylePresetId,
} from '../data/voiceConfig';
import {getBundledVoicePackUrl} from '../data/voicePackManifest';

export type VoicePlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface SynthesizeVoiceOptions {
  text: string;
  sectionId?: VoiceDeliveryContextId;
  presetId?: VoiceStylePresetId;
  signal?: AbortSignal;
}

const sessionWavUrlCache = new Map<string, string>();
const inFlightSyntheses = new Map<string, Promise<string>>();

function base64ToWavObjectUrl(base64Audio: string): string {
  const binary = window.atob(base64Audio);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], {type: 'audio/wav'});
  return URL.createObjectURL(blob);
}

export function buildVoiceCacheKey(
  text: string,
  sectionId: VoiceDeliveryContextId = 'home',
  presetId: VoiceStylePresetId = 'conversational'
): string {
  return [
    PRATIK_VOICE_IDENTITY.cacheVersion,
    PRATIK_VOICE_IDENTITY.model,
    PRATIK_VOICE_IDENTITY.prebuiltVoiceName,
    sectionId,
    presetId,
    text.trim(),
  ].join('|');
}

export function getCachedVoiceUrl(
  text: string,
  sectionId: VoiceDeliveryContextId = 'home',
  presetId: VoiceStylePresetId = 'conversational'
): string | null {
  const bundledUrl = getBundledVoicePackUrl(text);
  if (bundledUrl) {
    return bundledUrl;
  }
  const key = buildVoiceCacheKey(text, sectionId, presetId);
  return sessionWavUrlCache.get(key) ?? null;
}

export async function synthesizeVoiceClip({
  text,
  sectionId = 'home',
  presetId = 'conversational',
  signal,
}: SynthesizeVoiceOptions): Promise<string> {
  const cleanText = text.trim();
  if (!cleanText) {
    throw new Error('Speech text cannot be empty.');
  }

  // Always prefer bundled static voice pack assets (works on Vercel/static hosting with zero API latency)
  const bundledUrl = getBundledVoicePackUrl(cleanText);
  if (bundledUrl) {
    return bundledUrl;
  }

  const cacheKey = buildVoiceCacheKey(cleanText, sectionId, presetId);
  const existingUrl = sessionWavUrlCache.get(cacheKey);
  if (existingUrl) {
    return existingUrl;
  }

  let pending = inFlightSyntheses.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const response = await fetch('/api/avatar/tts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: cleanText,
          sectionId,
          presetId,
        }),
      });

      let payload: {ok?: boolean; audioBase64?: string; error?: string} | null = null;
      try {
        payload = (await response.json()) as {
          ok?: boolean;
          audioBase64?: string;
          error?: string;
        };
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.ok || !payload.audioBase64) {
        const message =
          payload?.error || `Voice generation failed (HTTP ${response.status}).`;
        throw new Error(message);
      }

      const wavUrl = base64ToWavObjectUrl(payload.audioBase64);
      sessionWavUrlCache.set(cacheKey, wavUrl);
      return wavUrl;
    })().finally(() => {
      inFlightSyntheses.delete(cacheKey);
    });
    inFlightSyntheses.set(cacheKey, pending);
  }

  if (!signal) {
    return pending;
  }

  if (signal.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  return new Promise<string>((resolve, reject) => {
    const onAbort = () => {
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, {once: true});
    pending!
      .then((url) => {
        signal.removeEventListener('abort', onAbort);
        resolve(url);
      })
      .catch((err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      });
  });
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
