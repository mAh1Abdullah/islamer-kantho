import clsx from "clsx";
import PropTypes from "prop-types";

export const DEFAULT_FILTER_CATEGORIES = [
  { title: "সকল বিভাগ", slug: "all" },
  { title: "তাফসীর", slug: "tafsir" },
  { title: "হাদীস", slug: "hadith" },
  { title: "সীরাত", slug: "sirath" },
  { title: "আকাঈদ", slug: "aqaidh" },
  { title: "সালাত", slug: "salath" },
  { title: "পারিবারিক জীবন", slug: "paribarik-jibon" },
  { title: "তাসাওউফ", slug: "tasauf" },
  { title: "ইসলামি অর্থনীতি", slug: "islamic-orthonithi" },
];

export function ArticleFilterTabs({ selectedCategory, onSelectCategory }) {
  return (
    <div
      role="tablist"
      aria-label="বিভাগ অনুযায়ী প্রবন্ধ ফিল্টার করুন"
      className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
    >
      {DEFAULT_FILTER_CATEGORIES.map((cat) => {
        const isActive = selectedCategory === cat.slug;
        return (
          <button
            key={cat.slug}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(cat.slug)}
            className={clsx(
              "px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer",
              isActive
                ? "bg-primary text-secondary shadow-2xs"
                : "bg-white text-slate-700 border border-slate-200 hover:border-secondary hover:text-primary"
            )}
          >
            {cat.title}
          </button>
        );
      })}
    </div>
  );
}

ArticleFilterTabs.propTypes = {
  selectedCategory: PropTypes.string.isRequired,
  onSelectCategory: PropTypes.func.isRequired,
};

export function ArticleGridSkeleton({ variant, gridColsClass }) {
  return (
    <div
      className={
        variant === "feed"
          ? "w-full flex flex-col gap-5 mb-10"
          : clsx("w-full grid gap-6 md:gap-7 mb-10", gridColsClass)
      }
    >
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-[220px] rounded-xl bg-white border border-slate-200 p-4 animate-pulse flex flex-col justify-between"
        >
          <div className="w-full h-24 bg-slate-200 rounded-lg" />
          <div className="space-y-2.5 my-3">
            <div className="h-3 w-24 bg-slate-200 rounded" />
            <div className="h-5 w-full bg-slate-200 rounded" />
          </div>
          <div className="h-3 w-32 bg-slate-200 rounded" />
        </div>
      ))}
    </div>
  );
}

ArticleGridSkeleton.propTypes = {
  variant: PropTypes.string,
  gridColsClass: PropTypes.string,
};
