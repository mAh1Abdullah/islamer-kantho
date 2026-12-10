/**
 * @fileoverview Compatibility barrel re-exporting Bangladesh division data
 * and Islamic prayer schedule utilities from the prayer-times feature.
 */
export {
  BANGLADESH_CITIES,
  isInsideBangladesh,
  haversineDistanceKm,
  findNearestBangladeshDivision,
  matchBangladeshDivisionByName,
  parseLocationPreference,
} from "@features/prayer-times/constants/divisions.data.js";

export {
  buildPrayerTimesFrom24HourMap,
  calculatePrayerTimes,
} from "@features/prayer-times/utils/prayerSchedule.utils.js";
