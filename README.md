# Islamer Kantho (ইসলামের কন্ঠ)

**Islamer Kantho** is a Bengali Islamic scholarly publication and digital archive built with **Next.js (Pages Router)**, **Tailwind CSS v4**, **Sanity CMS**, and the **Bun** toolkit. It pairs long-form Bengali articles (Tafsir, Hadith, Sirah, Aqidah, Fiqh) with reading-mode narration (`/api/tts` + Web Speech fallback), auto-indexed tables of contents, and localized Bangladesh division prayer times with Hijri/Gregorian calendars.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Runtime & Toolkit** | Bun `1.4+` (`bun test`, `bunx` scripts, `bunfig.toml`), Node.js `>=18.18.0` |
| **Framework** | Next.js 16 (Pages Router: SSG, ISR, SSR & API Routes) |
| **UI & Styling** | React 18.3, Tailwind CSS v4, Lucide & React Icons |
| **CMS & Media** | Sanity.io (`next-sanity`, `@sanity/client`, `@sanity/image-url`) with resilient offline fallback |
| **Client State & Type Safety** | SWR, native browser APIs, JSDoc `@typedef` contracts (`checkJs: true`) |
| **Quality & CI** | ESLint 10 (Flat Config), Prettier, `bun audit`, GitHub Actions |

---

## Local Setup

1. **Install dependencies**:
   ```bash
   bun install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   > Leaving `NEXT_PUBLIC_SANITY_PROJECT_ID` blank or set to a placeholder automatically enables **Resilient Fallback Mode** with built-in Bengali scholarly articles, categories, gallery items, and static pages.

3. **Start the development server**:
   ```bash
   bun run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables (`.env.example`)

| Variable | Scope | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Public | `""` (fallback mode) | Sanity.io project ID (`a-z0-9-`). |
| `NEXT_PUBLIC_SANITY_DATASET` | Public | `production` | Sanity dataset name. |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Public | `2023-05-03` | Sanity Content Lake API version. |
| `SANITY_API_TOKEN` | Server | `""` | Read token for draft/preview mode. |
| `SANITY_REVALIDATE_SECRET` | Server | `""` | Secret verified by `POST /api/revalidate` for ISR webhook updates. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public | `""` | Optional Google Analytics 4 Measurement ID. |

---

## Common Commands

| Command | Description |
| :--- | :--- |
| `bun run dev` | Start Next.js Turbopack dev server on `http://localhost:3000`. |
| `bun run test` | Run unit tests across `src/` with `bun test src`. |
| `bun run test:watch` | Run unit tests in watch mode. |
| `bun run lint` | Lint the entire repository with ESLint 10. |
| `bun run build` | Compile the production bundle (`NODE_ENV=production`). |
| `bun run start` | Serve the production build. |
| `bun run format:check` | Verify formatting with Prettier (`src/**/*.{js,jsx,mjs,css}`). |
| `bun run audit:deps` | Check installed packages for vulnerabilities (`bun audit`). |

---

## Documentation Index

- **[System Architecture & Data Flows](./docs/ARCHITECTURE.md)**
- **[Contributor & Agent Rulebook](./AGENTS.md)**
- **[Contribution Guide](./CONTRIBUTING.md)**
