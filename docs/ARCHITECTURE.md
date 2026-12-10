# System Architecture (`docs/ARCHITECTURE.md`)

**Islamer Kantho (ইসলামের কন্ঠ)** follows a feature-modular **Next.js Pages Router** architecture backed by a shared platform layer (`src/shared/`), domain feature modules (`src/features/`), and thin HTTP/page entrypoints (`src/pages/`).

---

## 1. Data Flow Overview

```mermaid
flowchart TD
    Browser[Client Browser / React 18 UI]
    Pages[Thin Pages Router Entrypoints<br/>src/pages/*]
    API[Next.js API Handlers<br/>src/pages/api/*]
    Features[Feature Hooks & Modules<br/>src/features/*]
    Repo[CMS Repositories & Fallback<br/>src/shared/cms/*]
    Sanity[(Sanity Content Lake)]
    Aladhan[(Aladhan & IP Geolocation APIs)]
    Solar[Shared Astronomical Solar Math<br/>prayerSchedule.utils.js]

    Browser -->|SSR / ISR Route Load| Pages
    Browser -->|Client Hydration & Interactions| Features
    Features -->|SWR / Fetch| API
    Pages -->|getStaticProps / getServerSideProps| Repo
    API -->|/api/articles, /api/search| Repo
    Repo -->|hasSanityConfig === true| Sanity
    Repo -->|Offline / Unconfigured Fallback| Repo
    API -->|/api/prayer-times, /api/location| Aladhan
    API -->|Upstream Timeout / Offline Fallback| Solar
    Sanity -->|POST /api/revalidate Webhook| Pages
```

---

## 2. Folder Responsibilities

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Routes & APIs** | `src/pages/` | Thin Next.js Pages Router views and HTTP API handlers (`articles`, `search`, `prayer-times`, `location`, `tts`, `revalidate`). Orchestrates props and delegates logic to features and repositories. |
| **Feature Modules** | `src/features/<domain>/` | Domain-scoped hooks, subcomponents, constants, and pure helpers (`articles`, `gallery`, `navigation`, `prayer-times`, `search`, `widgets`). |
| **Shared Platform** | `src/shared/` | Cross-cutting infrastructure with zero UI coupling: Sanity CMS repositories (`shared/cms/`), safe browser storage & clipboard utilities (`shared/browser/`), JSDoc `@typedef` domain contracts (`shared/types/`), and central constants (`shared/constants/`). |
| **Presentation Shell** | `src/components/` | Reusable layout primitives (`Layout`, `Header`, `Footer`, `SEO`, `BrandLogo`, `ArchivePostCard`, `Widgets`, `Article`). |
| **Pure Utilities** | `src/utils/` | Stateless formatting, URL sanitization, Bengali calendar/numeral formatting, Portable Text indexing, TTS chunking, and chronological article ranking. |
| **Sanity Client** | `src/lib/sanity.js` | Guarded Sanity client factory (`hasSanityConfig`) and fallback-safe `imageBuilder`. |

---

## 3. Core Architectural Flows

### A. Article Delivery & Chronological Feed
1. **SSG + ISR (`src/pages/index.jsx`, `src/pages/article/[slug].jsx`, `src/pages/[slug].jsx`)**: Pages fetch from `@shared/cms/article.repository` and `@shared/cms/site.repository` during build/revalidation.
2. **SSR Archives (`src/pages/archive/index.jsx`, `src/pages/category/[slug].jsx`)**: Server-render initial pages with CDN `s-maxage=3600` headers and hydrate client pagination via `@features/articles/hooks/usePaginatedArticles` against `GET /api/articles`.
3. **Chronological Ordering (`src/utils/articleRanking.utils.js`)**: Both repository fallbacks and client feeds sort newest-first by explicit publish timestamp (`date.publishedAt` / `publishedAt` / `publishedDate`), deduplicating by `slug`.
4. **On-Demand ISR (`src/pages/api/revalidate.js`)**: Validates HMAC signatures (`sanity-webhook-signature`) or Bearer secret (`SANITY_REVALIDATE_SECRET`) and calls `revalidateTag` + `res.revalidate` cleanly.

### B. Resilient Sanity CMS Repository Layer (`src/shared/cms/`)
- `projections.groq.js`: Shared GROQ fields and queries for lean article cards vs. full article details.
- `fallback.fixtures.js`: Complete Bengali scholarly articles, categories, galleries, and institutional pages used seamlessly when `hasSanityConfig` is `false` or network fetches fail.
- `article.repository.js` & `site.repository.js`: Public repository functions with guarded network calls and deterministic fallback parity.

### C. Division Prayer Times (`src/features/prayer-times/`)
1. `useDivisionPrayerTimes` checks stored manual/auto preferences (`ik_prayer_city_index`, `ik_prayer_location_source`) via `@shared/browser/storage.utils`.
2. On first visit or clicking the `MapPin` locate button, resolution tries browser Geolocation first (`findNearestBangladeshDivision` across all 8 Bangladesh divisions) and falls back to `GET /api/location` (Edge geo headers -> `ipwho.is`).
3. Daily schedules synchronize with `GET /api/prayer-times` (Aladhan API with timeout fallback to shared solar astronomy math `calculateAstronomicalPrayers24Hour` in `prayerSchedule.utils.js`).

### D. Article Narration & Reading Ergonomics (`src/features/articles/`)
- `buildArticleReadingData()` (`src/utils/articleContent.utils.js`) indexes Portable Text blocks once for both the interactive Table of Contents and TTS chunk boundaries.
- `useArticleSpeech()` streams synthesized Bengali audio via `/api/tts` (caching blobs in `ttsAudioCache.js` and aborting superseded fetches) and automatically falls back to `window.speechSynthesis` (`webSpeechDriver.js`) when offline.

---

## 4. Key Engineering Decisions

1. **Bun + JSDoc Type Discipline Without Extra Dependencies**: Uses Bun (`1.4+`) for fast dependency installation, test execution (`bun test src`), linting, and production builds (`cross-env NODE_ENV=production`), paired with `jsconfig.json` (`checkJs: true`) and `@shared/types/domain.types.js` JSDoc definitions.
2. **Zero-Crash Offline/Unconfigured Guarantee**: Every CMS, geolocation, prayer timing, and TTS pipeline degrades deterministically to local data or browser capabilities without runtime errors.
3. **Single Source of Constants & Browser Wrappers**: Pagination caps, search bounds, timings, and storage keys live in `@shared/constants/app.constants.js`; `localStorage` and clipboard access flow exclusively through `@shared/browser/*`.
