import Link from "next/link";
import PropTypes from "prop-types";
import { toBengaliNumber } from "@/utils/articleContent.utils";

export function SavedReadingListDrawer({
  savedArticles = [],
  onClose,
  onRemoveArticle,
}) {
  return (
    <div className="p-4 md:px-5 bg-[#FAF8F5] border-t border-[#E2D9C8]">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold text-[#044f4f] uppercase tracking-wider">
          আপনার সংরক্ষিত পাঠতালিকা ({toBengaliNumber(savedArticles.length)})
        </h4>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          বন্ধ করুন ✕
        </button>
      </div>

      {savedArticles.length === 0 ? (
        <p className="text-xs text-slate-600">কোনো প্রবন্ধ সংরক্ষিত নেই।</p>
      ) : (
        <ul className="divide-y divide-[#E2D9C8]/70 max-h-60 overflow-y-auto">
          {savedArticles.map((item) => (
            <li
              key={item.slug}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <Link
                  href={`/article/${item.slug}`}
                  onClick={onClose}
                  className="text-xs md:text-sm font-bold text-slate-900 hover:text-[#044f4f] block truncate"
                >
                  {item.title}
                </Link>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {item.categoryTitle} · {item.authorName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onRemoveArticle(item.slug)}
                title="তালিকা থেকে সরান"
                className="text-xs text-red-600 hover:underline shrink-0 cursor-pointer"
              >
                সরান
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

SavedReadingListDrawer.propTypes = {
  savedArticles: PropTypes.array,
  onClose: PropTypes.func,
  onRemoveArticle: PropTypes.func,
};
