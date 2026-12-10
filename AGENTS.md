# Contributor & AI Agent Rulebook (`AGENTS.md`)

Follow these strict conventions when modifying or extending **Islamer Kantho**:

---

## 1. Architecture & Dependency Boundaries

- **Pages (`src/pages/*`) Stay Thin**:
  - Page components compose layout, SEO metadata, feature hooks, and UI components. Do not embed inline GROQ queries, astronomy math, or storage wrappers directly inside route files.
  - Files inside `src/pages/api/*` must export only Next.js HTTP handlers (`export default async function handler(req, res)`).
- **Feature Isolation (`src/features/*`)**:
  - Group domain hooks, constants, utils, and feature-specific components under `src/features/<domain>/`.
  - Features may import from `@shared/*`, `@utils/*`, `@lib/*`, or `@components/*`, but features must **not** import internals from another feature.
- **Shared Platform Layer (`src/shared/*`)**:
  - Contains UI-free CMS repositories (`@shared/cms/*`), safe browser storage/clipboard helpers (`@shared/browser/*`), domain `@typedef` contracts (`@shared/types/domain.types.js`), and shared constants (`@shared/constants/app.constants.js`).
  - Never import React components or `src/pages/*` inside `src/shared/*`.

---

## 2. Naming & File Conventions

- **Explicit Domain Names**:
  - Name files and symbols after what they represent in the domain (e.g., `useDivisionPrayerTimes`, `calculateAstronomicalPrayers24Hour`, `GalleryLightboxModal`).
  - Avoid generic names like `helper.js`, `utils2.js`, `process()`, or `PageArticles` for exported page components.
- **Import Aliases**:
  - Prefer configured `jsconfig.json` path aliases (`@/*`, `@features/*`, `@shared/*`, `@components/*`, `@utils/*`, `@lib/*`) over multi-level relative paths (`../../../`).
- **Component & File Hygiene**:
  - Prefer focused modules under ~250 lines with a single clear responsibility.
  - Add JSDoc comments to document contracts and explain **why** non-obvious business logic exists, not *what* obvious code does.

---

## 3. Forbidden Patterns

1. **No Silent Catch Blocks**: Never write empty `catch {}` or swallowed promise rejections without returning an intentional fallback and logging in non-production (`process.env.NODE_ENV !== "production"`).
2. **No Direct `localStorage` or Inline Clipboard Polyfills**: Always use `readStorageItem`, `writeStorageItem`, `readStorageJson`, `writeStorageJson` (`@shared/browser/storage.utils`), and `copyTextToClipboard` (`@shared/browser/clipboard.utils`).
3. **No Magic Numbers or Duplicated Constants**: Place shared limits, debounces, storage keys, and `SITE_CONFIG` values inside `@shared/constants/app.constants.js`.
4. **No Legacy Service Modules**: Do not recreate `src/services/sanity.service.js`; import data queries from `@shared/cms/article.repository` or `@shared/cms/site.repository`.
5. **No Duplicate Solar or Sorting Math**: Reuse `calculatePrayerTimes` / `calculateAstronomicalPrayers24Hour` (`@features/prayer-times/utils/prayerSchedule.utils`) and `sortArticlesChronologically` (`@utils/articleRanking.utils`).
6. **No Unapproved Dependencies**: Do not add third-party packages to `package.json` without explicit approval.
7. **No Breaking Storage Keys or Routes**: Preserve existing `localStorage` keys (`ik_prayer_city_index`, `ik_prayer_location_source`, `ik_reader_font_scale`, `ik_saved_articles`), page URLs, and API JSON schemas.

---

## 4. Verification Gates Before Finishing Any Change

Run all checks via **Bun**:

```bash
bun run test
bun run lint
bun run build
```

When touching UI, layouts, or client interactions, also inspect desktop (`1440x900`) and mobile (`390x844`) viewports in a headless browser to verify zero console errors, zero broken images, and zero horizontal overflow.
