/**
 * @fileoverview Bengali article narration hook using cached `/api/tts` audio
 * with pre-fetching and offline Web Speech API fallback.
 */
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { normalizeSpeechSegments } from "@/utils/tts.utils";
import {
  clearAudioBlobCache,
  fetchChunkAudioBlobUrl,
} from "../utils/ttsAudioCache";
import {
  speakChunkWithWebSpeech,
  subscribeBengaliVoice,
} from "../utils/webSpeechDriver";

const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

export function useArticleSpeech({
  items = [],
  resetKey = null,
  onActiveBlockChange,
} = {}) {
  const segments = useMemo(() => normalizeSpeechSegments(items), [items]);

  const [ttsStatus, setTtsStatus] = useState("idle");
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [hasBengaliVoice, setHasBengaliVoice] = useState(false);
  const [ttsError, setTtsError] = useState(null);

  const segmentsRef = useRef(segments);
  const statusRef = useRef("idle");
  const segmentIndexRef = useRef(0);
  const chunkIndexRef = useRef(0);
  const rateRef = useRef(1);
  const voiceRef = useRef(null);
  const sessionIdRef = useRef(0);
  const engineRef = useRef("audio");
  const audioRef = useRef(null);
  const isAudioUnlockedRef = useRef(false);
  const abortControllerRef = useRef(null);
  const blobCacheRef = useRef(new Map());
  const inFlightCacheRef = useRef(new Map());
  const keepAliveTimerRef = useRef(null);
  const playChunkRef = useRef(null);
  const onActiveBlockChangeRef = useRef(onActiveBlockChange);

  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

  useEffect(() => {
    onActiveBlockChangeRef.current = onActiveBlockChange;
  }, [onActiveBlockChange]);

  const clearKeepAlive = useCallback(() => {
    if (keepAliveTimerRef.current) {
      clearInterval(keepAliveTimerRef.current);
      keepAliveTimerRef.current = null;
    }
  }, []);

  const ensureAudioElement = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const audio = new window.Audio();
      audio.preload = "auto";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const unlockAudioGesture = useCallback(() => {
    const audio = ensureAudioElement();
    if (!audio || isAudioUnlockedRef.current) return;
    isAudioUnlockedRef.current = true;
    try {
      audio.src = SILENT_WAV_DATA_URI;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((error) => {
          if (process.env.NODE_ENV !== "production") {
            console.warn("[tts] Silent gesture unlock warning:", error);
          }
        });
      }
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[tts] Audio unlock skipped:", error);
      }
    }
  }, [ensureAudioElement]);

  useEffect(() => {
    return subscribeBengaliVoice((bnVoice) => {
      voiceRef.current = bnVoice;
      setHasBengaliVoice(Boolean(bnVoice));
    });
  }, []);

  const stopAllEngines = useCallback(() => {
    clearKeepAlive();
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current.load();
      } catch (error) {
        if (process.env.NODE_ENV !== "production") {
          console.warn("[tts] Audio reset error:", error);
        }
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending || synth.paused) {
        synth.cancel();
      }
    }
  }, [clearKeepAlive]);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    stopAllEngines();
    statusRef.current = "idle";
    segmentIndexRef.current = 0;
    chunkIndexRef.current = 0;
    setTtsStatus("idle");
    setCurrentSegmentIndex(0);
    setTtsError(null);
    onActiveBlockChangeRef.current?.(null);
  }, [stopAllEngines]);

  useEffect(() => {
    sessionIdRef.current += 1;
    stopAllEngines();
    clearAudioBlobCache(blobCacheRef.current, inFlightCacheRef.current);
    statusRef.current = "idle";
    segmentIndexRef.current = 0;
    chunkIndexRef.current = 0;
    setTtsStatus("idle");
    setCurrentSegmentIndex(0);
    setTtsError(null);
    onActiveBlockChangeRef.current?.(null);
  }, [resetKey, stopAllEngines]);

  useEffect(() => {
    const blobCache = blobCacheRef.current;
    const inFlightCache = inFlightCacheRef.current;
    return () => {
      sessionIdRef.current += 1;
      stopAllEngines();
      clearAudioBlobCache(blobCache, inFlightCache);
    };
  }, [stopAllEngines]);

  const getNextChunkCoords = useCallback((segIdx, chkIdx) => {
    const segs = segmentsRef.current;
    const currentSeg = segs[segIdx];
    if (currentSeg && chkIdx + 1 < currentSeg.chunks.length) {
      return { segmentIdx: segIdx, chunkIdx: chkIdx + 1 };
    }
    if (segIdx + 1 < segs.length) {
      return { segmentIdx: segIdx + 1, chunkIdx: 0 };
    }
    return null;
  }, []);

  const prefetchNextChunk = useCallback(
    (segIdx, chkIdx) => {
      const next = getNextChunkCoords(segIdx, chkIdx);
      if (!next) return;
      const nextText =
        segmentsRef.current[next.segmentIdx]?.chunks?.[next.chunkIdx];
      if (!nextText || blobCacheRef.current.has(nextText)) return;
      fetchChunkAudioBlobUrl({
        text: nextText,
        blobCache: blobCacheRef.current,
        inFlightCache: inFlightCacheRef.current,
      }).catch((error) => {
        if (process.env.NODE_ENV !== "production") {
          console.warn("[tts] Prefetch skipped:", error);
        }
      });
    },
    [getNextChunkCoords]
  );

  const advanceOrFinish = useCallback(
    (segIdx, chkIdx, sessionId) => {
      if (
        sessionId !== sessionIdRef.current ||
        statusRef.current !== "playing"
      ) {
        return;
      }
      const next = getNextChunkCoords(segIdx, chkIdx);
      if (next && playChunkRef.current) {
        playChunkRef.current(next.segmentIdx, next.chunkIdx, {
          fromTransition: true,
        });
      } else {
        stop();
      }
    },
    [getNextChunkCoords, stop]
  );

  const tryWebSpeechFallback = useCallback(
    (chunkText, segIdx, chkIdx, sessionId) => {
      const started = speakChunkWithWebSpeech({
        chunkText,
        cachedVoice: voiceRef.current,
        rate: rateRef.current,
        isSessionActive: () =>
          sessionId === sessionIdRef.current &&
          statusRef.current === "playing",
        clearKeepAlive,
        setKeepAliveTimer: (timer) => {
          keepAliveTimerRef.current = timer;
        },
        onResolvedVoice: (bnVoice) => {
          engineRef.current = "speech";
          voiceRef.current = bnVoice;
          setHasBengaliVoice(true);
        },
        onStart: () => {
          statusRef.current = "playing";
          setTtsStatus("playing");
        },
        onEnd: () => {
          advanceOrFinish(segIdx, chkIdx, sessionId);
        },
        onError: (msg) => {
          sessionIdRef.current += 1;
          statusRef.current = "idle";
          setTtsStatus("idle");
          setTtsError(msg);
          onActiveBlockChangeRef.current?.(null);
        },
      });
      return started;
    },
    [advanceOrFinish, clearKeepAlive]
  );

  const failPlayback = useCallback((message) => {
    sessionIdRef.current += 1;
    statusRef.current = "idle";
    setTtsStatus("idle");
    setTtsError(message);
    onActiveBlockChangeRef.current?.(null);
  }, []);

  const playChunk = useCallback(
    async (segIdx, chkIdx = 0, { fromTransition = false } = {}) => {
      const segs = segmentsRef.current;
      if (!segs.length || segIdx < 0 || segIdx >= segs.length) {
        stop();
        return;
      }

      const segment = segs[segIdx];
      const chunkText = segment?.chunks?.[chkIdx];
      if (!chunkText) {
        const next = getNextChunkCoords(segIdx, chkIdx);
        if (next) {
          playChunk(next.segmentIdx, next.chunkIdx, { fromTransition });
        } else {
          stop();
        }
        return;
      }

      sessionIdRef.current += 1;
      const mySessionId = sessionIdRef.current;
      if (!fromTransition) stopAllEngines();
      else clearKeepAlive();

      segmentIndexRef.current = segIdx;
      chunkIndexRef.current = chkIdx;
      setCurrentSegmentIndex(segIdx);
      setTtsError(null);
      onActiveBlockChangeRef.current?.(segment.blockKey || null);

      if (!fromTransition) {
        statusRef.current = "loading";
        setTtsStatus("loading");
      }

      const audio = ensureAudioElement();
      if (!audio) {
        if (!tryWebSpeechFallback(chunkText, segIdx, chkIdx, mySessionId)) {
          failPlayback("আপনার ব্রাউজারে অডিও পাঠ সুবিধা পাওয়া যায়নি।");
        }
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const objectUrl = await fetchChunkAudioBlobUrl({
          text: chunkText,
          signal: controller.signal,
          blobCache: blobCacheRef.current,
          inFlightCache: inFlightCacheRef.current,
        });
        if (mySessionId !== sessionIdRef.current) return;

        engineRef.current = "audio";
        audio.onended = () => advanceOrFinish(segIdx, chkIdx, mySessionId);
        audio.onerror = () => {
          if (mySessionId !== sessionIdRef.current) return;
          if (!tryWebSpeechFallback(chunkText, segIdx, chkIdx, mySessionId)) {
            failPlayback(
              "অডিও পাঠ চালু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
            );
          }
        };

        audio.src = objectUrl;
        audio.playbackRate = rateRef.current || 1;
        await audio.play();

        if (mySessionId !== sessionIdRef.current) {
          audio.pause();
          return;
        }

        statusRef.current = "playing";
        setTtsStatus("playing");
        prefetchNextChunk(segIdx, chkIdx);
      } catch (err) {
        if (mySessionId !== sessionIdRef.current || err?.name === "AbortError") {
          return;
        }
        if (!tryWebSpeechFallback(chunkText, segIdx, chkIdx, mySessionId)) {
          failPlayback(
            "অডিও পাঠ চালু করা যায়নি। ইন্টারনেট সংযোগ বা ব্রাউজারের বাংলা ভয়েস পরীক্ষা করুন।"
          );
        }
      }
    },
    [
      stop,
      getNextChunkCoords,
      stopAllEngines,
      clearKeepAlive,
      ensureAudioElement,
      tryWebSpeechFallback,
      failPlayback,
      advanceOrFinish,
      prefetchNextChunk,
    ]
  );

  useEffect(() => {
    playChunkRef.current = playChunk;
  }, [playChunk]);

  const playSegmentAt = useCallback(
    (targetIdx) => {
      if (!segmentsRef.current.length) return;
      unlockAudioGesture();
      const clamped = Math.max(
        0,
        Math.min(segmentsRef.current.length - 1, targetIdx)
      );
      playChunk(clamped, 0);
    },
    [unlockAudioGesture, playChunk]
  );

  const togglePlayPause = useCallback(() => {
    if (!segmentsRef.current.length) return;
    if (statusRef.current === "idle") {
      unlockAudioGesture();
      playChunk(segmentIndexRef.current || 0, chunkIndexRef.current || 0);
      return;
    }
    if (statusRef.current === "loading") {
      stop();
      return;
    }
    if (statusRef.current === "playing") {
      statusRef.current = "paused";
      setTtsStatus("paused");
      clearKeepAlive();
      if (engineRef.current === "audio" && audioRef.current) {
        audioRef.current.pause();
      } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.pause();
      }
      return;
    }
    if (statusRef.current === "paused") {
      unlockAudioGesture();
      if (engineRef.current === "audio" && audioRef.current?.src) {
        statusRef.current = "playing";
        setTtsStatus("playing");
        audioRef.current.playbackRate = rateRef.current || 1;
        audioRef.current.play().catch(() => {
          playChunk(segmentIndexRef.current, chunkIndexRef.current);
        });
      } else {
        playChunk(segmentIndexRef.current, chunkIndexRef.current);
      }
    }
  }, [unlockAudioGesture, playChunk, stop, clearKeepAlive]);

  const prevSegment = useCallback(() => {
    unlockAudioGesture();
    playChunk(Math.max(0, segmentIndexRef.current - 1), 0);
  }, [unlockAudioGesture, playChunk]);

  const nextSegment = useCallback(() => {
    unlockAudioGesture();
    playChunk(
      Math.min(segmentsRef.current.length - 1, segmentIndexRef.current + 1),
      0
    );
  }, [unlockAudioGesture, playChunk]);

  const restart = useCallback(() => {
    unlockAudioGesture();
    playChunk(0, 0);
  }, [unlockAudioGesture, playChunk]);

  const changeSpeed = useCallback(
    (newRate) => {
      setPlaybackRate(newRate);
      rateRef.current = newRate;
      if (engineRef.current === "audio" && audioRef.current) {
        audioRef.current.playbackRate = newRate;
      } else if (
        engineRef.current === "speech" &&
        statusRef.current === "playing"
      ) {
        playChunk(segmentIndexRef.current, chunkIndexRef.current);
      }
    },
    [playChunk]
  );

  const clearTtsError = useCallback(() => setTtsError(null), []);

  return {
    segments,
    ttsStatus,
    currentSegmentIndex,
    playbackRate,
    hasBengaliVoice,
    isSupported: segments.length > 0,
    ttsError,
    clearTtsError,
    togglePlayPause,
    stop,
    restart,
    prevSegment,
    nextSegment,
    playSegmentAt,
    changeSpeed,
  };
}
