/**
 * @fileoverview State-driven search result list supporting idle, loading,
 * error, empty, and keyboard-navigable result states.
 */
import clsx from "clsx";
import ArchivePostCard from "@/components/card/ArchivePostCard";

/**
 * Renders the appropriate search outcome panel based on query status.
 *
 * @param {Object} props
 * @param {"idle" | "loading" | "error" | "empty" | "success"} props.status
 * @param {string} props.query
 * @param {import("@shared/types/domain.types.js").ArticleSummary[]} props.results
 * @param {number} props.activeIndex
 */
export default function SearchResultsList({
  status,
  query,
  results,
  activeIndex,
}) {
  return (
    <div className="max-w-4xl mx-auto mt-8">
      {status === "idle" && (
        <div className="text-center py-14 px-6 rounded-xl border border-slate-200 bg-slate-50/50">
          <h2 className="text-base font-bold text-slate-800 m-0 mb-2">
            খোঁজা শুরু করুন
          </h2>
          <p className="text-gray-500 text-sm m-0">
            আপনি যা খুঁজছেন তা টাইপ করুন — প্রবন্ধের শিরোনাম বা সারাংশ থেকে ফলাফল দেখানো হবে।
          </p>
        </div>
      )}

      {status === "loading" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex gap-4 p-4 rounded-xl border border-slate-200 bg-white animate-pulse"
            >
              <div className="h-24 w-32 shrink-0 rounded-lg bg-slate-200" />
              <div className="flex-1 space-y-2.5 py-1">
                <div className="h-3.5 w-1/3 rounded bg-slate-200" />
                <div className="h-5 w-full rounded bg-slate-200" />
                <div className="h-3.5 w-2/3 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="text-center bg-red-50/60 text-red-700 py-8 px-6 rounded-xl border border-red-200 max-w-lg mx-auto">
          <h2 className="text-base font-bold m-0 mb-1">সার্চ করা যায়নি</h2>
          <p className="text-sm font-medium m-0">একটু পরে আবার চেষ্টা করুন।</p>
        </div>
      )}

      {status === "empty" && (
        <div className="text-center py-14 px-6 rounded-xl border border-slate-200 bg-slate-50/50">
          <h2 className="text-base font-bold text-slate-800 m-0 mb-2">
            “{query}”-এর জন্য কোনো ফলাফল পাওয়া যায়নি
          </h2>
          <p className="text-gray-500 text-sm m-0">
            বানান পরীক্ষা করুন অথবা অন্য শব্দ দিয়ে খুঁজুন।
          </p>
        </div>
      )}

      {status === "success" && (
        <div>
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200">
            <h2 className="m-0 text-lg font-bold text-primary">
              অনুসন্ধান ফলাফল
            </h2>
            <span className="text-xs font-medium text-slate-500">
              “{query}” বিষয়ে {results.length}টি প্রবন্ধ
            </span>
          </div>

          <ul
            className="flex flex-col gap-4 list-none pl-0 m-0"
            role="listbox"
            aria-label="সার্চ ফলাফল"
          >
            {results.map((post, i) => (
              <li
                key={post._id || post.slug || i}
                role="option"
                aria-selected={i === activeIndex}
              >
                <div
                  className={clsx(
                    "rounded-xl transition-shadow",
                    i === activeIndex && "ring-2 ring-primary"
                  )}
                >
                  <ArchivePostCard article={post} variant="feed" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
