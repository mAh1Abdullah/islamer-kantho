import { BookOpen, Sparkles } from "lucide-react";

export function QuranVerseBlock({ node, anchorId, isActive, isReadingMode }) {
  const surahLabel = node.surahInfo || node.source;
  const translationText = node.translation || node.banglaTranslation;

  return (
    <div
      id={anchorId}
      className={`my-8 rounded-xl border border-primary/30 bg-primary/5 p-6 shadow-xs relative overflow-hidden scroll-mt-24 transition-all duration-300 ${
        isReadingMode ? "max-w-[580px] mx-auto" : ""
      } ${isActive ? "ring-2 ring-primary" : ""}`}
    >
      <div
        className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 text-primary/5 pointer-events-none"
        aria-hidden="true"
      >
        <BookOpen className="w-32 h-32" />
      </div>

      {surahLabel && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white mb-4">
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{surahLabel}</span>
        </div>
      )}

      {node.arabicText && (
        <p
          className="text-right text-2xl sm:text-3xl leading-[2.2]! mb-3 font-medium select-all text-slate-900"
          lang="ar"
          dir="rtl"
        >
          {node.arabicText}
        </p>
      )}

      {translationText && (
        <div className="mt-4 pt-4 border-t border-primary/20">
          <p className="mb-0! text-[15px]! leading-relaxed font-semibold text-slate-800">
            <strong className="text-primary font-bold">অনুবাদ: </strong>
            &ldquo;{translationText}&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}

export function HadithBlock({ node, anchorId, isActive, isReadingMode }) {
  const banglaText = node.banglaText || node.translation;

  return (
    <div
      id={anchorId}
      className={`my-8 rounded-xl border border-[#E2D9C8] bg-[#FAF8F5] p-6 shadow-xs relative scroll-mt-24 transition-all duration-300 ${
        isReadingMode ? "max-w-[580px] mx-auto" : ""
      } ${isActive ? "ring-2 ring-primary" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>হাদিস শরিফ</span>
        </div>
        {node.source && (
          <span className="rounded bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            {node.source}
          </span>
        )}
      </div>

      {node.narrator && (
        <p className="text-xs text-slate-600 mb-2 italic">
          হজরত {node.narrator} (রা.) থেকে বর্ণিত:
        </p>
      )}

      {node.arabicText && (
        <p
          dir="rtl"
          lang="ar"
          className="text-xl sm:text-2xl leading-[2]! text-right text-slate-900 font-medium my-2"
        >
          {node.arabicText}
        </p>
      )}

      {banglaText && (
        <p className="mt-3 mb-0! text-base text-slate-800 leading-relaxed border-l-2 border-primary pl-3 italic">
          {banglaText}
        </p>
      )}
    </div>
  );
}
