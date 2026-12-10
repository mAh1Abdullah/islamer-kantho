import PropTypes from "prop-types";

export const FONT_SCALES = [
  { key: "sm", label: "ছোট" },
  { key: "base", label: "স্বাভাবিক" },
  { key: "lg", label: "বড়" },
  { key: "xl", label: "অতি বড়" },
];

export function ReaderFontControls({ fontScale = "base", onChangeFontScale }) {
  const currentFontScaleIndex = Math.max(
    0,
    FONT_SCALES.findIndex((s) => s.key === fontScale)
  );

  const handleDecreaseFont = () => {
    if (currentFontScaleIndex > 0 && onChangeFontScale) {
      onChangeFontScale(FONT_SCALES[currentFontScaleIndex - 1].key);
    }
  };

  const handleIncreaseFont = () => {
    if (
      currentFontScaleIndex < FONT_SCALES.length - 1 &&
      onChangeFontScale
    ) {
      onChangeFontScale(FONT_SCALES[currentFontScaleIndex + 1].key);
    }
  };

  const handleResetFont = () => {
    if (onChangeFontScale) {
      onChangeFontScale("base");
    }
  };

  return (
    <div className="inline-flex items-center bg-white border border-[#E2D9C8] rounded-lg p-0.5">
      <button
        type="button"
        onClick={handleDecreaseFont}
        disabled={currentFontScaleIndex === 0}
        title="অক্ষরের আকার ছোট করুন"
        aria-label="অক্ষরের আকার ছোট করুন"
        className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 rounded cursor-pointer"
      >
        অ-
      </button>
      <button
        type="button"
        onClick={handleResetFont}
        title="স্বাভাবিক আকারে ফিরুন"
        className="px-2 py-1 text-[11px] font-semibold text-[#044f4f] border-x border-[#E2D9C8]/60 hover:bg-slate-50 cursor-pointer"
      >
        {FONT_SCALES[currentFontScaleIndex]?.label || "স্বাভাবিক"}
      </button>
      <button
        type="button"
        onClick={handleIncreaseFont}
        disabled={currentFontScaleIndex === FONT_SCALES.length - 1}
        title="অক্ষরের আকার বড় করুন"
        aria-label="অক্ষরের আকার বড় করুন"
        className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 rounded cursor-pointer"
      >
        অ+
      </button>
    </div>
  );
}

ReaderFontControls.propTypes = {
  fontScale: PropTypes.string,
  onChangeFontScale: PropTypes.func,
};
