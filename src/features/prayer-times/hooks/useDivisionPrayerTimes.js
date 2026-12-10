/**
 * @fileoverview Client hook managing Bangladesh division detection (GPS first, IP fallback),
 * persistent manual selection, live prayer times sync, and Hijri/Gregorian Bangla dates.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BANGLADESH_CITIES,
  findNearestBangladeshDivision,
  parseLocationPreference,
} from "../constants/divisions.data";
import {
  buildPrayerTimesFrom24HourMap,
  calculatePrayerTimes,
} from "../utils/prayerSchedule.utils";
import {
  formatBanglaDate,
  gregorianToHijri,
  toBanglaDigits,
} from "@/utils/banglaDate.utils";
import { readStorageItem, writeStorageItem } from "@shared/browser/storage.utils";

const CITY_STORAGE_KEY = "ik_prayer_city_index";
const LOCATION_SOURCE_STORAGE_KEY = "ik_prayer_location_source";

function requestBrowserCoordinates(options) {
  return new Promise((resolve, reject) => {
    if (
      typeof navigator === "undefined" ||
      !navigator.geolocation ||
      typeof navigator.geolocation.getCurrentPosition !== "function"
    ) {
      reject(new Error("Geolocation unavailable"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

export function useDivisionPrayerTimes() {
  const [selectedCityIndex, setSelectedCityIndex] = useState(0);
  const [now, setNow] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [apiSchedule, setApiSchedule] = useState(null);
  const detectRequestIdRef = useRef(0);

  const persistPreference = useCallback((index, source) => {
    writeStorageItem(CITY_STORAGE_KEY, String(index));
    writeStorageItem(LOCATION_SOURCE_STORAGE_KEY, source);
  }, []);

  const detectDivisionLocation = useCallback(async () => {
    const requestId = ++detectRequestIdRef.current;
    setIsDetecting(true);

    const commitAutoDivision = (index) => {
      if (detectRequestIdRef.current !== requestId) return;
      const safeIndex =
        Number.isInteger(index) &&
        index >= 0 &&
        index < BANGLADESH_CITIES.length
          ? index
          : 0;
      setSelectedCityIndex(safeIndex);
      persistPreference(safeIndex, "auto");
      setIsDetecting(false);
    };

    try {
      const position = await requestBrowserCoordinates({
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 300000,
      });

      if (detectRequestIdRef.current !== requestId) return;

      const resolved = findNearestBangladeshDivision(
        position.coords.latitude,
        position.coords.longitude
      );
      commitAutoDivision(resolved.insideBangladesh ? resolved.index : 0);
      return;
    } catch (gpsError) {
      if (process.env.NODE_ENV !== "production") {
        console.debug("[location] GPS unavailable, falling back to IP:", gpsError?.message || gpsError);
      }
    }

    if (detectRequestIdRef.current !== requestId) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
      const response = await fetch("/api/location", {
        signal: controller.signal,
      });
      if (response.ok) {
        const data = await response.json();
        if (
          detectRequestIdRef.current === requestId &&
          Number.isInteger(data?.divisionIndex) &&
          data.divisionIndex >= 0 &&
          data.divisionIndex < BANGLADESH_CITIES.length
        ) {
          commitAutoDivision(data.divisionIndex);
          return;
        }
      }
    } catch (ipError) {
      if (ipError?.name !== "AbortError" && process.env.NODE_ENV !== "production") {
        console.debug("[location] IP lookup fallback skipped:", ipError?.message || ipError);
      }
    } finally {
      clearTimeout(timeoutId);
      if (detectRequestIdRef.current === requestId) {
        setIsDetecting(false);
      }
    }
  }, [persistPreference]);

  useEffect(() => {
    const rawIndex = readStorageItem(CITY_STORAGE_KEY, null);
    const rawSource = readStorageItem(LOCATION_SOURCE_STORAGE_KEY, null);
    const pref = parseLocationPreference(rawIndex, rawSource);
    if (pref.index !== null) {
      setSelectedCityIndex(pref.index);
    }

    setNow(new Date());
    const timer = setInterval(() => {
      setNow(new Date());
    }, 60000);

    if (pref.source !== "manual") {
      detectDivisionLocation();
    }

    return () => {
      detectRequestIdRef.current += 1;
      clearInterval(timer);
    };
  }, [detectDivisionLocation]);

  const activeCity =
    BANGLADESH_CITIES[selectedCityIndex] || BANGLADESH_CITIES[0];

  useEffect(() => {
    const controller = new AbortController();

    const syncDivisionTimings = async () => {
      try {
        const response = await fetch(
          `/api/prayer-times?city=${encodeURIComponent(activeCity.nameEn)}`,
          { signal: controller.signal }
        );
        if (!response.ok) return;
        const data = await response.json();
        if (controller.signal.aborted || !data?.prayers) return;
        setApiSchedule({
          cityNameEn: activeCity.nameEn,
          prayers: data.prayers,
        });
      } catch (err) {
        if (err?.name !== "AbortError" && process.env.NODE_ENV !== "production") {
          console.debug("[prayer-times] API sync skipped, using local math:", err?.message || err);
        }
      }
    };

    syncDivisionTimings();
    return () => controller.abort();
  }, [activeCity.nameEn]);

  const prayerData = useMemo(() => {
    if (!now) return null;
    if (apiSchedule && apiSchedule.cityNameEn === activeCity.nameEn) {
      const normalized = buildPrayerTimesFrom24HourMap(
        apiSchedule.prayers,
        now
      );
      if (normalized) return normalized;
    }
    return calculatePrayerTimes(
      now,
      activeCity.latitude,
      activeCity.longitude
    );
  }, [now, activeCity, apiSchedule]);

  const gregorianString = useMemo(
    () => (now ? formatBanglaDate(now.toISOString()) : ""),
    [now]
  );

  const hijriString = useMemo(() => {
    if (!now) return "";
    const h = gregorianToHijri(now);
    return `${toBanglaDigits(h.day)} ${h.monthName} ${toBanglaDigits(h.year)} হিজরি`;
  }, [now]);

  const selectManualCity = useCallback(
    (nextIndex) => {
      detectRequestIdRef.current += 1;
      setIsDetecting(false);
      setSelectedCityIndex(nextIndex);
      persistPreference(nextIndex, "manual");
    },
    [persistPreference]
  );

  return {
    cities: BANGLADESH_CITIES,
    selectedCityIndex,
    isDetecting,
    prayerData,
    gregorianString,
    hijriString,
    selectManualCity,
    locateCurrentDivision: detectDivisionLocation,
  };
}
