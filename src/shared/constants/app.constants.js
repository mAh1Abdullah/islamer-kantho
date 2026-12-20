/**
 * @fileoverview Centralized domain and UI constants shared across Islamer Kantho features.
 */

export const PAGINATION_LIMITS = {
  HOMEPAGE_FEED: 9,
  ARCHIVE_PAGE: 12,
  MAX_API_LIMIT: 24,
};

export const UI_TIMINGS_MS = {
  SEARCH_DEBOUNCE: 350,
  CLIPBOARD_FEEDBACK: 2600,
  SHARE_FEEDBACK: 2200,
};

export const STORAGE_KEYS = {
  READER_FONT_SCALE: "ik_reader_font_scale",
  SAVED_ARTICLES: "ik_saved_articles",
  PRAYER_DIVISION: "ik_prayer_division_v1",
};

export const SEARCH_CONSTRAINTS = {
  MAX_QUERY_LENGTH: 120,
};

export const SITE_CONFIG = {
  siteName: "ইসলামের কন্ঠ",
  domain: "https://islamerkantho.org",
  defaultTitle: "ইসলামের কন্ঠ - বাংলা ভাষায় বিশুদ্ধ ইসলামী জ্ঞানের ক্ষেত্র",
  defaultDescription:
    "“ইসলামের কন্ঠ” এর মাধ্যমে জনসম্মুখে ‘আহলে সুন্নাত ওয়াল জামাআত’ এর আক্বীদাহ অনুযায়ী ইসলামের সঠিক চিত্র উপস্থাপন, সেই সাথে অপব্যাখ্যা ও ভ্রান্ত ধারনা নিরসনের লক্ষ্যে কাজ করা আমাদের একমাত্র উদ্দেশ্য।",
  defaultOgImage: "https://islamerkantho.org/img/branding/og_image.jpeg",
  twitterHandle: "@islamer_kantho",
  locale: "bn_BD",
  contactEmail: "islamerkantho@gmail.com",
  logoPath:
    "/assets/aistudio/730414233_1623772143083761_4670456679254529518_n_d904e10c.jpg",
};
