import PropTypes from "prop-types";
import { Loader2 } from "lucide-react";

const PLAYBACK_SPEEDS = [
  { value: 0.75, label: "০.৭৫x" },
  { value: 1, label: "১x" },
  { value: 1.25, label: "১.২৫x" },
  { value: 1.5, label: "১.৫x" },
];

export function ReaderSpeechControls({
  speechSupported,
  ttsStatus,
  currentSegmentIndex,
  totalSegments,
  playbackRate,
  onTogglePlayPause,
  onPrevSegment,
  onStop,
  onNextSegment,
  onChangeSpeed,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {speechSupported ? (
        <>
          <button
            type="button"
            onClick={onTogglePlayPause}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all cursor-pointer shadow-sm ${
              ttsStatus === "playing"
                ? "bg-[#D1BB9E] text-[#044f4f] hover:bg-[#c5ab89]"
                : "bg-[#044f4f] text-white hover:bg-[#033b3b]"
            }`}
          >
            {ttsStatus === "loading" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>প্রস্তুত হচ্ছে...</span>
              </>
            ) : ttsStatus === "playing" ? (
              <>
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>পাঠ বিরতি</span>
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>
                  {ttsStatus === "paused"
                    ? "পাঠ চালিয়ে যান"
                    : "প্রবন্ধটি শুনুন"}
                </span>
              </>
            )}
          </button>

          {ttsStatus !== "idle" && (
            <div className="inline-flex items-center gap-1 bg-white border border-[#E2D9C8] rounded-lg p-1">
              <button
                type="button"
                onClick={onPrevSegment}
                disabled={currentSegmentIndex <= 0}
                title="পূর্ববর্তী অনুচ্ছেদ"
                aria-label="পূর্ববর্তী অনুচ্ছেদ"
                className="p-1.5 rounded hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={onStop}
                title="পাঠ বন্ধ করুন"
                aria-label="পাঠ বন্ধ করুন"
                className="p-1.5 rounded hover:bg-red-50 text-red-600 cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <rect x="5" y="5" width="10" height="10" rx="1.5" />
                </svg>
              </button>

              <button
                type="button"
                onClick={onNextSegment}
                disabled={currentSegmentIndex >= totalSegments - 1}
                title="পরবর্তী অনুচ্ছেদ"
                aria-label="পরবর্তী অনুচ্ছেদ"
                className="p-1.5 rounded hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          )}

          <div
            className="inline-flex items-center bg-white border border-[#E2D9C8] rounded-lg p-0.5"
            aria-label="পাঠের গতি"
          >
            <span className="text-[11px] font-medium text-slate-500 px-2">
              গতি:
            </span>
            {PLAYBACK_SPEEDS.map((spd) => (
              <button
                key={spd.value}
                type="button"
                onClick={() => onChangeSpeed(spd.value)}
                className={`px-2 py-1 text-[11px] font-bold rounded-md transition-colors cursor-pointer ${
                  playbackRate === spd.value
                    ? "bg-[#044f4f] text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {spd.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <span className="text-xs text-slate-500">
          পাঠ করার মতো কোনো অংশ পাওয়া যায়নি
        </span>
      )}
    </div>
  );
}

ReaderSpeechControls.propTypes = {
  speechSupported: PropTypes.bool,
  ttsStatus: PropTypes.string,
  currentSegmentIndex: PropTypes.number,
  totalSegments: PropTypes.number,
  playbackRate: PropTypes.number,
  onTogglePlayPause: PropTypes.func,
  onPrevSegment: PropTypes.func,
  onStop: PropTypes.func,
  onNextSegment: PropTypes.func,
  onChangeSpeed: PropTypes.func,
};
