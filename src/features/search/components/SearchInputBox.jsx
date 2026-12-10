/**
 * @fileoverview Search bar with clear control and quick topic tag buttons.
 */
import { Search, X } from "lucide-react";

const POPULAR_SEARCH_TAGS = [
  { name: "তাফসীর", term: "তাফসীর" },
  { name: "হাদীস", term: "হাদীস" },
  { name: "ঈমান", term: "ঈমান" },
  { name: "সীরাত", term: "সীরাত" },
  { name: "পারিবারিক জীবন", term: "পারিবারিক জীবন" },
];

/**
 * Search query input box with keyboard shortcuts and popular topic tags.
 *
 * @param {Object} props
 * @param {import("react").RefObject<HTMLInputElement>} props.inputRef
 * @param {string} props.value
 * @param {(nextValue: string) => void} props.onChange
 * @param {() => void} props.onClear
 * @param {() => void} props.onSubmit
 * @param {(term: string) => void} props.onTagSelect
 * @param {(event: import("react").KeyboardEvent<HTMLInputElement>) => void} props.onKeyDown
 */
export default function SearchInputBox({
  inputRef,
  value,
  onChange,
  onClear,
  onSubmit,
  onTagSelect,
  onKeyDown,
}) {
  return (
    <div className="max-w-xl mx-auto mb-10">
      <div className="relative flex items-center bg-white border border-gray-300 rounded-lg shadow-xs hover:border-primary focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20 transition-all duration-200 overflow-hidden">
        <input
          ref={inputRef}
          type="text"
          placeholder="প্রবন্ধ, বিষয় বা লেখক খুঁজুন..."
          aria-label="প্রবন্ধ সার্চ করুন"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
          className="w-full bg-transparent border-none pl-4 pr-2 py-3 text-base focus:outline-none focus:ring-0 text-gray-800 placeholder-gray-400"
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="অনুসন্ধান মুছে ফেলুন"
            title="মুছে ফেলুন"
            className="p-2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={onSubmit}
          aria-label="অনুসন্ধান করুন"
          className="h-full px-5 py-3.5 bg-primary hover:bg-[#033a3a] text-secondary flex items-center justify-center transition-colors cursor-pointer"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 justify-center items-center">
        <span className="text-xs text-gray-500 font-semibold mr-1">
          জনপ্রিয় অনুসন্ধান:
        </span>
        {POPULAR_SEARCH_TAGS.map((tag) => (
          <button
            key={tag.term}
            type="button"
            onClick={() => onTagSelect(tag.term)}
            className="text-xs px-2.5 py-1 bg-slate-50 hover:bg-secondary/15 border border-slate-200 hover:border-secondary hover:text-primary rounded-md text-gray-700 transition-all cursor-pointer font-medium"
          >
            {tag.name}
          </button>
        ))}
      </div>
    </div>
  );
}
