/**
 * @fileoverview Pure solar calculation and 24-hour API normalization helpers
 * for Bangladesh Standard Time (UTC+6) Islamic prayer schedules.
 */

const degToRad = (d) => (d * Math.PI) / 180;
const radToDeg = (r) => (r * 180) / Math.PI;

const normalizeMinutes = (decimalHours) => {
  const h = ((decimalHours % 24) + 24) % 24;
  let totalMinutes = Math.round(h * 60);
  if (totalMinutes >= 1440) totalMinutes -= 1440;
  return totalMinutes;
};

const formatMinutes12Hour = (totalMinutes) => {
  const hours24 = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  const hours12 = hours24 % 12 || 12;
  const period = hours24 >= 12 ? "PM" : "AM";
  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
};

const parse24HourToMinutes = (rawTime) => {
  if (!rawTime || typeof rawTime !== "string") return null;
  const match = rawTime.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const buildScheduleResult = (minutesMap, date = new Date()) => {
  const tz = 6; // Bangladesh Standard Time (UTC+6)
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const bdMinutes = (utcMinutes + tz * 60) % 1440;

  const schedule = [
    { label: "ফজর", minutes: minutesMap.fajr },
    { label: "যোহর", minutes: minutesMap.dhuhr },
    { label: "আসর", minutes: minutesMap.asr },
    { label: "মাগরিব", minutes: minutesMap.maghrib },
    { label: "ইশা", minutes: minutesMap.isha },
  ];

  const upcoming = schedule.find((item) => item.minutes > bdMinutes);
  const nextEntry = upcoming || schedule[0];

  return {
    fajr: formatMinutes12Hour(minutesMap.fajr),
    dhuhr: formatMinutes12Hour(minutesMap.dhuhr),
    asr: formatMinutes12Hour(minutesMap.asr),
    maghrib: formatMinutes12Hour(minutesMap.maghrib),
    isha: formatMinutes12Hour(minutesMap.isha),
    nextPrayer: nextEntry.label,
    nextPrayerTime: formatMinutes12Hour(nextEntry.minutes),
  };
};

/**
 * Converts a server 24-hour timing payload ({ Fajr, Dhuhr, Asr, Maghrib, Isha })
 * into formatted 12-hour strings and computes nextPrayer in UTC+6.
 */
export function buildPrayerTimesFrom24HourMap(timings24, date = new Date()) {
  if (!timings24 || typeof timings24 !== "object") return null;
  const fajr = parse24HourToMinutes(timings24.Fajr ?? timings24.fajr);
  const dhuhr = parse24HourToMinutes(timings24.Dhuhr ?? timings24.dhuhr);
  const asr = parse24HourToMinutes(timings24.Asr ?? timings24.asr);
  const maghrib = parse24HourToMinutes(timings24.Maghrib ?? timings24.maghrib);
  const isha = parse24HourToMinutes(timings24.Isha ?? timings24.isha);

  if (
    fajr === null ||
    dhuhr === null ||
    asr === null ||
    maghrib === null ||
    isha === null
  ) {
    return null;
  }

  return buildScheduleResult({ fajr, dhuhr, asr, maghrib, isha }, date);
}

const formatMinutes24Hour = (totalMinutes) => {
  const hours24 = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

function computeDailyPrayerMinutes(
  date = new Date(),
  latitude = 23.8103,
  longitude = 90.4125
) {
  const tz = 6; // Bangladesh Standard Time (UTC+6)

  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / 86400000);

  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = degToRad(latitude);
  const noon = 12 + tz - longitude / 15 - eqTime / 60;

  const getHourAngle = (angleBelowHorizonDeg) => {
    const zenithRad = degToRad(90 + angleBelowHorizonDeg);
    const cosH =
      (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(decl)) /
      (Math.cos(latRad) * Math.cos(decl));
    const clamped = Math.max(-1, Math.min(1, cosH));
    return radToDeg(Math.acos(clamped)) / 15;
  };

  const getAsrHourAngle = (shadowFactor = 1) => {
    const targetAlt = Math.atan(
      1 / (shadowFactor + Math.tan(Math.abs(latRad - decl)))
    );
    const sinAlt = Math.sin(targetAlt);
    const cosH =
      (sinAlt - Math.sin(latRad) * Math.sin(decl)) /
      (Math.cos(latRad) * Math.cos(decl));
    const clamped = Math.max(-1, Math.min(1, cosH));
    return radToDeg(Math.acos(clamped)) / 15;
  };

  return {
    fajr: normalizeMinutes(noon - getHourAngle(18)),
    dhuhr: normalizeMinutes(noon + 0.03),
    asr: normalizeMinutes(noon + getAsrHourAngle(1)),
    maghrib: normalizeMinutes(noon + getHourAngle(0.833) + 0.03),
    isha: normalizeMinutes(noon + getHourAngle(18)),
  };
}

/**
 * Computes daily Islamic prayer times for a coordinate in 24-hour HH:mm strings
 * (used as the server API fallback when Aladhan is unreachable).
 */
export function calculateAstronomicalPrayers24Hour(
  date = new Date(),
  latitude = 23.8103,
  longitude = 90.4125
) {
  const minutes = computeDailyPrayerMinutes(date, latitude, longitude);
  return {
    Fajr: formatMinutes24Hour(minutes.fajr),
    Dhuhr: formatMinutes24Hour(minutes.dhuhr),
    Asr: formatMinutes24Hour(minutes.asr),
    Maghrib: formatMinutes24Hour(minutes.maghrib),
    Isha: formatMinutes24Hour(minutes.isha),
  };
}

/**
 * Computes daily Islamic prayer times for a coordinate using
 * University of Islamic Sciences, Karachi solar angles (Fajr 18 deg, Isha 18 deg).
 */
export function calculatePrayerTimes(
  date = new Date(),
  latitude = 23.8103,
  longitude = 90.4125
) {
  return buildScheduleResult(
    computeDailyPrayerMinutes(date, latitude, longitude),
    date
  );
}
