/**
 * @fileoverview Audio blob URL cache and `/api/tts` fetcher for Bengali speech narration.
 */

/**
 * Revokes all cached object URLs and clears pending in-flight requests.
 *
 * @param {Map<string, string>} blobCache
 * @param {Map<string, Promise<string>>} inFlightCache
 */
export function clearAudioBlobCache(blobCache, inFlightCache) {
  blobCache.forEach((url) => {
    try {
      URL.revokeObjectURL(url);
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[tts] Failed to revoke audio object URL:", error);
      }
    }
  });
  blobCache.clear();
  inFlightCache.clear();
}

/**
 * Fetches or retrieves a cached object URL for synthesized Bengali speech.
 *
 * @param {Object} params
 * @param {string} params.text
 * @param {AbortSignal} [params.signal]
 * @param {Map<string, string>} params.blobCache
 * @param {Map<string, Promise<string>>} params.inFlightCache
 * @returns {Promise<string>}
 */
export async function fetchChunkAudioBlobUrl({
  text,
  signal,
  blobCache,
  inFlightCache,
}) {
  const cached = blobCache.get(text);
  if (cached) return cached;

  const existingInFlight = inFlightCache.get(text);
  if (existingInFlight) return existingInFlight;

  const requestPromise = (async () => {
    const res = await fetch(
      `/api/tts?lang=bn&q=${encodeURIComponent(text)}`,
      { signal }
    );
    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }
    const blob = await res.blob();
    if (!blob || blob.size === 0) {
      throw new Error("Empty TTS audio blob");
    }
    const objectUrl = URL.createObjectURL(blob);
    blobCache.set(text, objectUrl);
    return objectUrl;
  })().finally(() => {
    inFlightCache.delete(text);
  });

  inFlightCache.set(text, requestPromise);
  return requestPromise;
}
