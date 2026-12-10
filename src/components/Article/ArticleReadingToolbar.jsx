import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { toBengaliNumber } from "@/utils/articleContent.utils";
import { useArticleSpeech } from "@features/articles/hooks/useArticleSpeech";
import {
  readStorageJson,
  writeStorageJson,
} from "@shared/browser/storage.utils";
import { copyTextToClipboard } from "@shared/browser/clipboard.utils";
import { STORAGE_KEYS, UI_TIMINGS_MS } from "@shared/constants/app.constants";
import { ReaderSpeechControls } from "@features/articles/components/reading-toolbar/ReaderSpeechControls";
import { ReaderFontControls } from "@features/articles/components/reading-toolbar/ReaderFontControls";
import { SavedReadingListDrawer } from "@features/articles/components/reading-toolbar/SavedReadingListDrawer";

export default function ArticleReadingToolbar({
  post,
  ttsSegments = [],
  fontScale = "base",
  onChangeFontScale,
  activeBlockKey = null,
  onActiveBlockChange,
  requestedPlayRequest = null,
}) {
  const {
    segments,
    ttsStatus,
    currentSegmentIndex,
    playbackRate,
    isSupported: speechSupported,
    ttsError,
    clearTtsError,
    togglePlayPause,
    stop,
    prevSegment,
    nextSegment,
    playSegmentAt,
    changeSpeed,
  } = useArticleSpeech({
    items: ttsSegments,
    resetKey: post?.slug || null,
    onActiveBlockChange,
  });

  const [savedArticles, setSavedArticles] = useState([]);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [citationCopied, setCitationCopied] = useState(false);
  const citationTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (citationTimerRef.current) {
        clearTimeout(citationTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const parsed = readStorageJson(STORAGE_KEYS.SAVED_ARTICLES, []);
    if (Array.isArray(parsed)) {
      setSavedArticles(parsed);
    }
  }, [post?.slug]);

  useEffect(() => {
    if (!requestedPlayRequest?.blockKey || !segments.length) return;
    const matchIndex = segments.findIndex(
      (s) => s.blockKey === requestedPlayRequest.blockKey
    );
    if (matchIndex !== -1) {
      playSegmentAt(matchIndex);
    }
  }, [requestedPlayRequest, segments, playSegmentAt]);

  const isCurrentBookmarked = savedArticles.some(
    (item) => item.slug === post?.slug
  );

  const handleToggleBookmark = () => {
    if (!post?.slug) return;
    let updated = [];
    if (isCurrentBookmarked) {
      updated = savedArticles.filter((item) => item.slug !== post.slug);
    } else {
      const categoryObj = Array.isArray(post.categories)
        ? post.categories[0]
        : post.categories || post.category;
      const newEntry = {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt || "",
        categoryTitle: categoryObj?.title || "প্রবন্ধ",
        authorName: post.author?.name || "ইসলামের কন্ঠ",
        savedAt: new Date().toISOString(),
      };
      updated = [newEntry, ...savedArticles];
    }
    setSavedArticles(updated);
    writeStorageJson(STORAGE_KEYS.SAVED_ARTICLES, updated);
  };

  const handleRemoveSavedArticle = (slugToRemove) => {
    const updated = savedArticles.filter((item) => item.slug !== slugToRemove);
    setSavedArticles(updated);
    writeStorageJson(STORAGE_KEYS.SAVED_ARTICLES, updated);
  };

  const handleCopyCitation = async () => {
    if (!post || typeof window === "undefined") return;
    const authorName = post.author?.name || "ইসলামের কন্ঠ সম্পাদনা পরিষদ";
    const citationText = `“${post.title}” — ${authorName}, ইসলামের কন্ঠ। সূত্র: ${window.location.href}`;

    const copied = await copyTextToClipboard(citationText);
    if (copied) {
      setCitationCopied(true);
      if (citationTimerRef.current) {
        clearTimeout(citationTimerRef.current);
      }
      citationTimerRef.current = setTimeout(() => {
        setCitationCopied(false);
      }, UI_TIMINGS_MS.CLIPBOARD_FEEDBACK);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const activeSegment = segments[currentSegmentIndex] || segments[0];
  const totalSegments = segments.length;
  const segmentProgressPercent =
    totalSegments > 0
      ? Math.round(((currentSegmentIndex + 1) / totalSegments) * 100)
      : 0;

  return (
    <div className="my-6 rounded-xl border border-[#E2D9C8] bg-white shadow-sm overflow-hidden print:hidden">
      <div className="p-4 md:px-5 md:py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-gradient-to-r from-[#044f4f]/[0.05] via-[#FAF8F5] to-[#D1BB9E]/[0.12]">
        <ReaderSpeechControls
          speechSupported={speechSupported}
          ttsStatus={ttsStatus}
          currentSegmentIndex={currentSegmentIndex}
          totalSegments={totalSegments}
          playbackRate={playbackRate}
          onTogglePlayPause={togglePlayPause}
          onPrevSegment={prevSegment}
          onStop={stop}
          onNextSegment={nextSegment}
          onChangeSpeed={changeSpeed}
        />

        <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E2D9C8]/70">
          <ReaderFontControls
            fontScale={fontScale}
            onChangeFontScale={onChangeFontScale}
          />

          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              isCurrentBookmarked
                ? "bg-[#044f4f] text-white border-[#044f4f]"
                : "bg-white text-slate-800 border-[#E2D9C8] hover:border-[#044f4f]"
            }`}
          >
            <svg
              className="w-3.5 h-3.5"
              fill={isCurrentBookmarked ? "currentColor" : "none"}
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
            <span>{isCurrentBookmarked ? "সংরক্ষিত" : "সংরক্ষণ"}</span>
          </button>

          {savedArticles.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSavedDrawer((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF8F5] text-[#044f4f] border border-[#D1BB9E] hover:bg-[#D1BB9E]/25 transition-colors cursor-pointer"
            >
              <span>পাঠতালিকা ({toBengaliNumber(savedArticles.length)})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyCitation}
            title="প্রবন্ধের উদ্ধৃতি কপি করুন"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              citationCopied
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white text-slate-800 border-[#E2D9C8] hover:border-[#044f4f]"
            }`}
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
                strokeWidth={2}
                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            <span>{citationCopied ? "উদ্ধৃতি কপি হয়েছে!" : "উদ্ধৃতি কপি"}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            title="প্রবন্ধটি প্রিন্ট করুন"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-[#E2D9C8] hover:border-[#044f4f] transition-colors cursor-pointer"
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
                strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            <span className="hidden sm:inline">প্রিন্ট</span>
          </button>
        </div>
      </div>

      {ttsError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 px-4 md:px-5 py-2.5 bg-red-50 border-t border-red-200 text-xs text-red-800"
        >
          <span>{ttsError}</span>
          <button
            type="button"
            onClick={clearTtsError}
            className="text-xs font-bold text-red-700 hover:underline shrink-0 cursor-pointer"
          >
            বন্ধ করুন
          </button>
        </div>
      )}

      {(ttsStatus !== "idle" || activeBlockKey) && totalSegments > 0 && (
        <div className="px-4 md:px-5 py-3 bg-[#044f4f] text-white border-t border-[#044f4f]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-[#D1BB9E]">
                {ttsStatus === "loading"
                  ? "অডিও প্রস্তুত করা হচ্ছে:"
                  : ttsStatus === "paused"
                    ? "পাঠ বিরতিতে আছে:"
                    : "এখন পাঠ করা হচ্ছে:"}
              </span>
              <span className="font-medium text-white truncate max-w-md">
                {activeSegment?.label || "অনুচ্ছেদ"}
              </span>
            </div>
            <div className="text-[11px] text-[#D1BB9E] font-semibold">
              অংশ {toBengaliNumber(currentSegmentIndex + 1)} /{" "}
              {toBengaliNumber(totalSegments)} (
              {toBengaliNumber(segmentProgressPercent)}%)
            </div>
          </div>

          <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#D1BB9E] transition-all duration-300"
              style={{ width: `${segmentProgressPercent}%` }}
            />
          </div>
        </div>
      )}

      {showSavedDrawer && (
        <SavedReadingListDrawer
          savedArticles={savedArticles}
          onClose={() => setShowSavedDrawer(false)}
          onRemoveArticle={handleRemoveSavedArticle}
        />
      )}
    </div>
  );
}

ArticleReadingToolbar.propTypes = {
  post: PropTypes.object,
  ttsSegments: PropTypes.array,
  fontScale: PropTypes.string,
  onChangeFontScale: PropTypes.func,
  activeBlockKey: PropTypes.string,
  onActiveBlockChange: PropTypes.func,
  requestedPlayRequest: PropTypes.object,
};
