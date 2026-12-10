/**
 * @fileoverview Daily Islamic prayer times & Hijri date API (/api/prayer-times).
 * Fetches live Aladhan timings per Bangladesh division and falls back to shared
 * solar astronomical math + Intl.DateTimeFormat when upstream is unavailable.
 */
import {
  BANGLADESH_CITIES,
  matchBangladeshDivisionByName,
} from "@features/prayer-times/constants/divisions.data";
import { calculateAstronomicalPrayers24Hour } from "@features/prayer-times/utils/prayerSchedule.utils";

const HIJRI_MONTH_NAMES_EN = {
  1: "Muharram",
  2: "Safar",
  3: "Rabi al-Awwal",
  4: "Rabi al-Thani",
  5: "Jumada al-Ula",
  6: "Jumada al-Thani",
  7: "Rajab",
  8: "Sha'ban",
  9: "Ramadan",
  10: "Shawwal",
  11: "Dhu al-Qi'dah",
  12: "Dhu al-Hijjah",
};

const getBangladeshDateParts = (now = new Date()) => {
  const bstMs = now.getTime() + 6 * 3600 * 1000;
  const bstDate = new Date(bstMs);
  return {
    bstDate,
    dd: String(bstDate.getUTCDate()).padStart(2, "0"),
    mm: String(bstDate.getUTCMonth() + 1).padStart(2, "0"),
    yyyy: String(bstDate.getUTCFullYear()),
  };
};

const calculateCalendarDates = (date) => {
  const { bstDate } = getBangladeshDateParts(date);
  const gregorian = {
    day: String(bstDate.getUTCDate()),
    monthNumber: bstDate.getUTCMonth() + 1,
    monthEn: date.toLocaleString("en-US", {
      month: "long",
      timeZone: "Asia/Dhaka",
    }),
    year: String(bstDate.getUTCFullYear()),
  };

  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
      timeZone: "Asia/Dhaka",
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }).formatToParts(date);

    const dayPart = parts.find((p) => p.type === "day")?.value || "15";
    const monthNum =
      parseInt(parts.find((p) => p.type === "month")?.value || "5", 10) || 5;
    const yearPart =
      (parts.find((p) => p.type === "year")?.value || "1448").replace(
        /[^0-9]/g,
        ""
      ) || "1448";

    return {
      gregorian,
      hijri: {
        day: dayPart,
        monthNumber: monthNum,
        monthEn: HIJRI_MONTH_NAMES_EN[monthNum] || "Jumada al-Ula",
        monthAr: "",
        year: yearPart,
        designation: "AH",
      },
    };
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[api/prayer-times] Hijri formatter fallback used:", err);
    }
    return {
      gregorian,
      hijri: {
        day: "15",
        monthNumber: 5,
        monthEn: "Jumada al-Ula",
        monthAr: "",
        year: "1448",
        designation: "AH",
      },
    };
  }
};

function resolveRequestedDivision(req) {
  const queryCity =
    typeof req.query?.city === "string" ? req.query.city.trim() : "";
  if (queryCity) {
    const idx = matchBangladeshDivisionByName(queryCity);
    if (idx >= 0) return BANGLADESH_CITIES[idx];
  }

  const rawHeaderCity = req.headers["x-vercel-ip-city"];
  if (rawHeaderCity && typeof rawHeaderCity === "string") {
    try {
      const idx = matchBangladeshDivisionByName(
        decodeURIComponent(rawHeaderCity)
      );
      if (idx >= 0) return BANGLADESH_CITIES[idx];
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[api/prayer-times] Ignored malformed x-vercel-ip-city header:", err);
      }
    }
  }

  return BANGLADESH_CITIES[0];
}

async function fetchUpstreamAladhanSchedule(division, dd, mm, yyyy) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(
      `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${division.latitude}&longitude=${division.longitude}&method=1&school=0`,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      }
    );

    if (!response.ok) {
      if (process.env.NODE_ENV !== "production") {
        console.debug(`[api/prayer-times] Aladhan unavailable (HTTP ${response.status}); serving local astronomical schedule.`);
      }
      return null;
    }

    const data = await response.json();
    const timings = data?.data?.timings;
    const hijri = data?.data?.date?.hijri;
    const gregorian = data?.data?.date?.gregorian;

    if (!timings || !hijri || !gregorian) {
      return null;
    }

    return {
      prayers: {
        Fajr: timings.Fajr,
        Dhuhr: timings.Dhuhr,
        Asr: timings.Asr,
        Maghrib: timings.Maghrib,
        Isha: timings.Isha,
      },
      hijri: {
        day: hijri.day,
        monthNumber: hijri.month?.number || null,
        monthEn: hijri.month?.en || "",
        monthAr: hijri.month?.ar || "",
        year: hijri.year,
        designation: hijri.designation?.abbreviated || "AH",
      },
      gregorian: {
        day: gregorian.day,
        monthNumber: gregorian.month?.number || null,
        monthEn: gregorian.month?.en || "",
        year: gregorian.year,
      },
    };
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.debug("[api/prayer-times] Upstream fetch fallback active:", err?.message || err);
    }
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export default async function handler(req, res) {
  if (req.method && req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const division = resolveRequestedDivision(req);
  const location = {
    city: division.nameEn,
    divisionName: division.name,
    country: "Bangladesh",
  };

  // Cache per division query for 1 hour, stale while revalidate for 1 day
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );

  const now = new Date();
  const { dd, mm, yyyy } = getBangladeshDateParts(now);

  const upstream = await fetchUpstreamAladhanSchedule(division, dd, mm, yyyy);
  if (upstream) {
    return res.status(200).json({ location, ...upstream });
  }

  const { gregorian, hijri } = calculateCalendarDates(now);
  const prayers = calculateAstronomicalPrayers24Hour(
    now,
    division.latitude,
    division.longitude
  );

  return res.status(200).json({
    location,
    prayers,
    hijri,
    gregorian,
  });
}
