/**
 * @fileoverview Browser Web Speech API fallback driver for Bengali narration
 * with Chromium pause/resume keep-alive workaround.
 */
import { selectBestBengaliVoice } from "@/utils/tts.utils";

/**
 * Subscribes to available browser speech voices and picks the best Bengali voice.
 *
 * @param {(voice: SpeechSynthesisVoice|null) => void} onVoiceDetected
 * @returns {() => void} Cleanup listener
 */
export function subscribeBengaliVoice(onVoiceDetected) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return () => {};
  }

  const updateVoice = () => {
    const voices = window.speechSynthesis.getVoices() || [];
    onVoiceDetected(selectBestBengaliVoice(voices));
  };

  updateVoice();
  const synth = window.speechSynthesis;
  if (typeof synth.addEventListener === "function") {
    synth.addEventListener("voiceschanged", updateVoice);
    return () => synth.removeEventListener("voiceschanged", updateVoice);
  }
  synth.onvoiceschanged = updateVoice;
  return () => {
    synth.onvoiceschanged = null;
  };
}

/**
 * Speaks a single chunk via Web Speech API if a Bengali voice is installed.
 *
 * @param {Object} params
 * @param {string} params.chunkText
 * @param {SpeechSynthesisVoice|null} params.cachedVoice
 * @param {number} params.rate
 * @param {() => boolean} params.isSessionActive
 * @param {() => void} params.onStart
 * @param {() => void} params.onEnd
 * @param {(message: string) => void} params.onError
 * @param {() => void} params.clearKeepAlive
 * @param {(timer: ReturnType<typeof setInterval>) => void} params.setKeepAliveTimer
 * @param {(voice: SpeechSynthesisVoice) => void} params.onResolvedVoice
 * @returns {boolean} True when Web Speech playback started.
 */
export function speakChunkWithWebSpeech({
  chunkText,
  cachedVoice,
  rate,
  isSessionActive,
  onStart,
  onEnd,
  onError,
  clearKeepAlive,
  setKeepAliveTimer,
  onResolvedVoice,
}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  const synth = window.speechSynthesis;
  const freshVoices = synth.getVoices() || [];
  const bnVoice = cachedVoice || selectBestBengaliVoice(freshVoices);
  if (!bnVoice) return false;

  onResolvedVoice(bnVoice);
  if (synth.paused) {
    synth.resume();
  }

  const utterance = new window.SpeechSynthesisUtterance(chunkText);
  utterance.voice = bnVoice;
  utterance.lang = bnVoice.lang || "bn-BD";
  utterance.rate = rate || 1;

  utterance.onstart = () => {
    if (!isSessionActive()) return;
    onStart();
  };

  utterance.onend = () => {
    clearKeepAlive();
    onEnd();
  };

  utterance.onerror = (event) => {
    clearKeepAlive();
    if (!isSessionActive()) return;
    if (event?.error === "canceled" || event?.error === "interrupted") return;
    onError("এই ডিভাইসে অডিও পাঠ চালু করা যায়নি।");
  };

  clearKeepAlive();
  onStart();
  synth.speak(utterance);

  // Keep Chromium SpeechSynthesis alive if a chunk approaches 10+ seconds
  const timer = setInterval(() => {
    if (!isSessionActive()) {
      clearKeepAlive();
      return;
    }
    if (synth.speaking && !synth.paused) {
      synth.pause();
      synth.resume();
    }
  }, 10000);
  setKeepAliveTimer(timer);

  return true;
}
