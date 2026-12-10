/**
 * @fileoverview Bangladesh administrative division coordinates, aliases,
 * and deterministic division resolution helpers.
 */

export const BANGLADESH_CITIES = [
  {
    name: "ঢাকা",
    nameEn: "Dhaka",
    latitude: 23.8103,
    longitude: 90.4125,
    aliases: [
      "dhaka",
      "ঢাকা",
      "dacca",
      "gazipur",
      "narayanganj",
      "savar",
      "tongi",
      "tangail",
      "narsingdi",
      "manikganj",
      "munshiganj",
      "faridpur",
      "madaripur",
      "shariatpur",
      "gopalganj",
      "rajbari",
      "kishoreganj",
    ],
  },
  {
    name: "চট্টগ্রাম",
    nameEn: "Chattogram",
    latitude: 22.3569,
    longitude: 91.7832,
    aliases: [
      "chattogram",
      "chittagong",
      "চট্টগ্রাম",
      "comilla",
      "cumilla",
      "coxs bazar",
      "cox bazar",
      "coxsbazar",
      "noakhali",
      "feni",
      "chandpur",
      "brahmanbaria",
      "lakshmipur",
      "rangamati",
      "bandarban",
      "khagrachhari",
      "khagrachari",
    ],
  },
  {
    name: "সিলেট",
    nameEn: "Sylhet",
    latitude: 24.8949,
    longitude: 91.8687,
    aliases: [
      "sylhet",
      "সিলেট",
      "moulvibazar",
      "maulvibazar",
      "habiganj",
      "sunamganj",
      "srimangal",
      "sreemangal",
    ],
  },
  {
    name: "রাজশাহী",
    nameEn: "Rajshahi",
    latitude: 24.3745,
    longitude: 88.6042,
    aliases: [
      "rajshahi",
      "রাজশাহী",
      "bogra",
      "bogura",
      "pabna",
      "sirajganj",
      "natore",
      "naogaon",
      "chapainawabganj",
      "nawabganj",
      "joypurhat",
    ],
  },
  {
    name: "খুলনা",
    nameEn: "Khulna",
    latitude: 22.8456,
    longitude: 89.5403,
    aliases: [
      "khulna",
      "খুলনা",
      "jessore",
      "jashore",
      "kushtia",
      "satkhira",
      "bagerhat",
      "chuadanga",
      "jhenaidah",
      "magura",
      "meherpur",
      "narail",
      "benapole",
    ],
  },
  {
    name: "বরিশাল",
    nameEn: "Barishal",
    latitude: 22.701,
    longitude: 90.3535,
    aliases: [
      "barishal",
      "barisal",
      "বরিশাল",
      "patuakhali",
      "bhola",
      "pirojpur",
      "jhalokati",
      "jhalokathi",
      "barguna",
      "kuakata",
    ],
  },
  {
    name: "রংপুর",
    nameEn: "Rangpur",
    latitude: 25.7439,
    longitude: 89.2752,
    aliases: [
      "rangpur",
      "রংপুর",
      "dinajpur",
      "gaibandha",
      "kurigram",
      "lalmonirhat",
      "nilphamari",
      "panchagarh",
      "thakurgaon",
      "saidpur",
    ],
  },
  {
    name: "ময়মনসিংহ",
    nameEn: "Mymensingh",
    latitude: 24.7471,
    longitude: 90.4203,
    aliases: [
      "mymensingh",
      "ময়মনসিংহ",
      "ময়মনসিংহ",
      "jamalpur",
      "netrokona",
      "netrakona",
      "sherpur",
    ],
  },
];

const degToRad = (d) => (d * Math.PI) / 180;

export function isInsideBangladesh(latitude, longitude) {
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return false;
  }
  return (
    latitude >= 20.2 &&
    latitude <= 26.8 &&
    longitude >= 87.9 &&
    longitude <= 92.8
  );
}

export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const earthRadiusKm = 6371;
  const dLat = degToRad(lat2 - lat1);
  const dLon = degToRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degToRad(lat1)) *
      Math.cos(degToRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

/**
 * Resolves GPS coordinates strictly to the nearest Bangladesh division.
 * Coordinates outside Bangladesh fall back to Dhaka (index 0).
 */
export function findNearestBangladeshDivision(latitude, longitude) {
  if (!isInsideBangladesh(latitude, longitude)) {
    return {
      index: 0,
      city: BANGLADESH_CITIES[0],
      distanceKm: null,
      insideBangladesh: false,
    };
  }

  let bestIndex = 0;
  let minDistance = Infinity;

  for (let i = 0; i < BANGLADESH_CITIES.length; i++) {
    const city = BANGLADESH_CITIES[i];
    const dist = haversineDistanceKm(
      latitude,
      longitude,
      city.latitude,
      city.longitude
    );
    if (dist < minDistance) {
      minDistance = dist;
      bestIndex = i;
    }
  }

  return {
    index: bestIndex,
    city: BANGLADESH_CITIES[bestIndex],
    distanceKm: Math.round(minDistance * 10) / 10,
    insideBangladesh: true,
  };
}

const normalizeLocationToken = (value) => {
  if (!value || typeof value !== "string") return "";
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’`.]/g, "")
    .replace(/[-_]/g, " ")
    .replace(/\b(division|district|sadar|zila|zilla|city|bibhag)\b/g, " ")
    .replace(/(বিভাগ|জেলা|সদর)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

/**
 * Matches an English or Bengali division, city, or district name against
 * one of the 8 Bangladesh divisions. Returns index 0..7 or -1 if unmatched.
 */
export function matchBangladeshDivisionByName(nameOrRegion) {
  const token = normalizeLocationToken(nameOrRegion);
  if (!token) return -1;

  for (let i = 0; i < BANGLADESH_CITIES.length; i++) {
    const city = BANGLADESH_CITIES[i];
    if (
      normalizeLocationToken(city.nameEn) === token ||
      normalizeLocationToken(city.name) === token
    ) {
      return i;
    }
    const aliases = city.aliases || [];
    for (const alias of aliases) {
      if (normalizeLocationToken(alias) === token) {
        return i;
      }
    }
  }

  for (let i = 0; i < BANGLADESH_CITIES.length; i++) {
    const aliases = BANGLADESH_CITIES[i].aliases || [];
    for (const alias of aliases) {
      const normalizedAlias = normalizeLocationToken(alias);
      if (normalizedAlias.length >= 4 && token.includes(normalizedAlias)) {
        return i;
      }
    }
  }

  return -1;
}

export function parseLocationPreference(rawIndex, rawSource) {
  let index = null;
  if (rawIndex !== null && rawIndex !== undefined && rawIndex !== "") {
    const parsed = Number(rawIndex);
    if (
      Number.isInteger(parsed) &&
      parsed >= 0 &&
      parsed < BANGLADESH_CITIES.length
    ) {
      index = parsed;
    }
  }
  const source =
    rawSource === "manual" || rawSource === "auto" ? rawSource : null;
  return { index, source };
}
