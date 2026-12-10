import { memo } from "react";
import { MapPin, Loader2, Calendar } from "lucide-react";
import clsx from "clsx";
import { toBanglaDigits } from "@/utils/banglaDate.utils";
import { useDivisionPrayerTimes } from "@features/prayer-times/hooks/useDivisionPrayerTimes";

const PRAYER_LIST = [
  { key: "fajr", label: "ফজর" },
  { key: "dhuhr", label: "যোহর" },
  { key: "asr", label: "আসর" },
  { key: "maghrib", label: "মাগরিব" },
  { key: "isha", label: "ইশা" },
];

const formatCompactBanglaTime = (timeStr) => {
  if (!timeStr) return "";
  const cleaned = String(timeStr).replace(/\s*(AM|PM)$/i, "").trim();
  return toBanglaDigits(cleaned);
};

const SecondaryNavbar = () => {
  const {
    cities,
    selectedCityIndex,
    isDetecting,
    prayerData,
    gregorianString,
    hijriString,
    selectManualCity,
    locateCurrentDivision,
  } = useDivisionPrayerTimes();

  return (
    <div
      className="sticky top-0 z-40 bg-primary text-white w-full max-w-full border-t border-white/10 border-b border-secondary/30 shadow-sm print:hidden"
      style={{ fontFamily: 'var(--font-hnt), "Arial", sans-serif' }}
    >
      <div className="container-lg mx-auto w-full max-w-full px-3 sm:px-4 py-1.5 flex flex-row items-center justify-between gap-4 overflow-x-auto no-scrollbar whitespace-nowrap text-[clamp(0.74rem,0.71rem+0.18vw,0.84rem)] leading-snug">
        {/* Left Group: Interactive Division Selector, Locate Trigger & Five Daily Prayer Times */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <div className="inline-flex items-center gap-0.5 pr-2 border-r border-white/20">
            <button
              type="button"
              onClick={locateCurrentDivision}
              disabled={isDetecting}
              aria-label="বর্তমান বিভাগ নির্ণয় করুন"
              aria-busy={isDetecting}
              title="বর্তমান অবস্থান থেকে বিভাগ নির্ণয় করুন"
              className="inline-flex items-center justify-center p-1 -ml-1 rounded text-secondary hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-secondary/70 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isDetecting ? (
                <Loader2
                  className="h-3.5 w-3.5 shrink-0 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
            <select
              aria-label="নামাজের স্থান নির্বাচন করুন"
              value={selectedCityIndex}
              onChange={(e) => selectManualCity(Number(e.target.value))}
              className="bg-primary text-secondary font-bold text-xs sm:text-[13px] border-none focus:outline-none focus:ring-1 focus:ring-secondary/60 rounded py-0.5 pr-1 cursor-pointer"
            >
              {cities.map((city, idx) => (
                <option
                  key={city.nameEn}
                  value={idx}
                  className="bg-primary text-white font-medium"
                >
                  {city.name}
                </option>
              ))}
            </select>
          </div>

          {prayerData ? (
            <div className="flex items-center gap-2 sm:gap-3 text-white/95 font-medium">
              {PRAYER_LIST.map((item) => {
                const isNext = prayerData.nextPrayer === item.label;
                return (
                  <span
                    key={item.key}
                    title={isNext ? `পরবর্তী ওয়াক্ত: ${item.label}` : item.label}
                    className={clsx(
                      "inline-flex items-center gap-1 shrink-0 tabular-nums transition-colors",
                      isNext &&
                        "bg-white/15 border border-secondary/50 rounded px-1.5 py-0.5 text-white"
                    )}
                  >
                    <strong className="font-bold text-secondary">
                      {item.label}:
                    </strong>
                    <span>{formatCompactBanglaTime(prayerData[item.key])}</span>
                  </span>
                );
              })}
            </div>
          ) : (
            <span className="animate-pulse bg-white/20 h-4 w-56 rounded" />
          )}
        </div>

        {/* Right Group: Gregorian & Hijri Date in Bangla */}
        <div className="flex items-center justify-end font-semibold text-white/95 shrink-0 pl-2.5 border-l border-white/15">
          {gregorianString && hijriString ? (
            <span className="inline-flex items-center gap-1.5">
              <Calendar
                className="h-3.5 w-3.5 shrink-0 text-secondary"
                aria-hidden="true"
              />
              <span>
                {gregorianString} · {hijriString}
              </span>
            </span>
          ) : (
            <span className="animate-pulse bg-white/20 h-4 w-44 rounded" />
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(SecondaryNavbar);
