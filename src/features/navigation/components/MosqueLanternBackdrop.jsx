/**
 * @fileoverview Decorative Islamic mosque silhouette, swinging hanging lanterns,
 * and repeating arabesque SVG patterns for the site footer.
 */

const MOSQUE_AND_WAVE_PATH = `
  M 0 218
  L 22 218
  C 20 198, 42 180, 68 175
  L 76 175
  L 76 126
  L 72 126
  L 75 118
  L 84 110
  L 93 118
  L 96 126
  L 92 126
  L 92 182
  L 106 182
  C 95 142, 134 106, 185 95
  L 190 85
  L 195 95
  C 246 106, 285 142, 274 182
  L 288 182
  L 288 140
  L 285 140
  L 288 133
  L 295 126
  L 302 133
  L 305 140
  L 302 140
  L 302 192
  C 324 192, 344 204, 348 218
  C 362 216, 378 223, 376 234
  C 660 246, 1040 222, 1440 135
  L 1440 265
  L 0 265
  Z
`;

const MOSQUE_GOLDEN_RIM_PATH = `
  M 0 218
  L 22 218
  C 20 198, 42 180, 68 175
  L 76 175
  L 76 126
  L 72 126
  L 75 118
  L 84 110
  L 93 118
  L 96 126
  L 92 126
  L 92 182
  L 106 182
  C 95 142, 134 106, 185 95
  L 190 85
  L 195 95
  C 246 106, 285 142, 274 182
  L 288 182
  L 288 140
  L 285 140
  L 288 133
  L 295 126
  L 302 133
  L 305 140
  L 302 140
  L 302 192
  C 324 192, 344 204, 348 218
  C 362 216, 378 223, 376 234
  C 660 246, 1040 222, 1440 135
`;

const HangingLantern = ({
  x,
  anchorY = 22,
  cordLength = 50,
  scale = 1,
  swayClass = "animate-lantern-slow",
}) => (
  <g transform={`translate(${x}, ${anchorY})`} aria-hidden="true">
    <circle cx="0" cy="0" r="3" fill="#044f4f" stroke="#D1BB9E" strokeWidth="1.6" />
    <g className={swayClass}>
      <line x1="0" y1="2" x2="0" y2={cordLength} stroke="#044f4f" strokeWidth="1.6" opacity="0.9" />
      <line x1="0" y1="2" x2="0" y2={cordLength} stroke="#D1BB9E" strokeWidth="0.85" opacity="0.7" />
      <g transform={`translate(0, ${cordLength}) scale(${scale})`}>
        <circle cx="0" cy="3" r="3" fill="none" stroke="#044f4f" strokeWidth="1.8" />
        <path d="M-7 13 C-7 7, 7 7, 7 13 L11 16 L-11 16 Z" fill="#044f4f" stroke="#D1BB9E" strokeWidth="1" />
        <rect x="-12" y="16" width="24" height="3" rx="1" fill="#D1BB9E" />
        <path d="M-11 19 L11 19 L9 44 L-9 44 Z" fill="#044f4f" stroke="#044f4f" strokeWidth="1.5" />
        <path d="M-8 23 C-8 20.5, -4 20.5, -4 23 L-4 40 L-8 40 Z" fill="#FDFBF7" stroke="#D1BB9E" strokeWidth="0.9" />
        <path d="M-2.5 22 C-2.5 19.5, 2.5 19.5, 2.5 22 L2.5 40 L-2.5 40 Z" fill="#FDFBF7" stroke="#D1BB9E" strokeWidth="1" />
        <path d="M4 23 C4 20.5, 8 20.5, 8 23 L8 40 L4 40 Z" fill="#FDFBF7" stroke="#D1BB9E" strokeWidth="0.9" />
        <circle cx="0" cy="32" r="2.2" fill="#D1BB9E" opacity="0.85" />
        <rect x="-10" y="44" width="20" height="2.5" rx="1" fill="#D1BB9E" />
        <path d="M-8 46.5 L8 46.5 L4 52 L0 57 L-4 52 Z" fill="#044f4f" stroke="#D1BB9E" strokeWidth="0.9" />
      </g>
    </g>
  </g>
);

const LanternSupportPole = () => (
  <g aria-hidden="true">
    <rect x="1392" y="16" width="8" height="165" rx="3" fill="#044f4f" stroke="#D1BB9E" strokeWidth="1.4" />
    <rect x="1388" y="142" width="16" height="6" rx="2" fill="#D1BB9E" />
    <rect x="1390" y="76" width="12" height="4" rx="1.5" fill="#D1BB9E" />
    <circle cx="1396" cy="12" r="5" fill="#044f4f" stroke="#D1BB9E" strokeWidth="1.5" />
    <path d="M1396 3 L1398 8 L1394 8 Z" fill="#D1BB9E" />
    <path d="M 1218 22 L 1396 22" stroke="#044f4f" strokeWidth="5.5" strokeLinecap="round" />
    <path d="M 1218 22 L 1396 22" stroke="#D1BB9E" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M 1218 22 C 1211 22, 1209 15, 1215 13 C 1220 11, 1222 17, 1218 18" fill="none" stroke="#044f4f" strokeWidth="3" strokeLinecap="round" />
    <path d="M 1218 22 C 1211 22, 1209 15, 1215 13 C 1220 11, 1222 17, 1218 18" fill="none" stroke="#D1BB9E" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M 1354 22 C 1372 22, 1392 40, 1392 64" fill="none" stroke="#044f4f" strokeWidth="4" strokeLinecap="round" />
    <path d="M 1354 22 C 1372 22, 1392 40, 1392 64" fill="none" stroke="#D1BB9E" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M 1368 24 C 1375 34, 1382 40, 1392 45" fill="none" stroke="#D1BB9E" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="1378" cy="33" r="2.2" fill="#D1BB9E" />
  </g>
);

const CrescentFinial = ({ cx, cy, scale = 1 }) => (
  <g transform={`translate(${cx}, ${cy}) scale(${scale})`} aria-hidden="true">
    <line x1="0" y1="0" x2="0" y2="14" stroke="#D1BB9E" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="0" cy="8" r="2.2" fill="#D1BB9E" />
    <path d="M-7 -4 A 7.5 7.5 0 1 0 7 -4 A 5.8 5.8 0 1 1 -7 -4 Z" fill="#044f4f" stroke="#D1BB9E" strokeWidth="1.5" />
  </g>
);

export function MosqueLanternBackdrop() {
  return (
    <div
      className="relative w-full pointer-events-none overflow-hidden -mb-1"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-[145px] sm:h-[190px] md:h-[235px] lg:h-[260px] block"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="footer-islamic-arabesque-crest"
            x="0"
            y="0"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M24 2 L30 18 L46 24 L30 30 L24 46 L18 30 L2 24 L18 18 Z"
              fill="none"
              stroke="#D1BB9E"
              strokeWidth="0.75"
              strokeOpacity="0.18"
            />
            <path
              d="M10 10 L38 10 L38 38 L10 38 Z"
              fill="none"
              stroke="#D1BB9E"
              strokeWidth="0.6"
              strokeOpacity="0.12"
              transform="rotate(45 24 24)"
            />
            <circle
              cx="24"
              cy="24"
              r="4"
              fill="none"
              stroke="#D1BB9E"
              strokeWidth="0.65"
              strokeOpacity="0.16"
            />
            <path
              d="M0 0 L10 10 M48 0 L38 10 M0 48 L10 38 M48 48 L38 38"
              stroke="#D1BB9E"
              strokeWidth="0.6"
              strokeOpacity="0.14"
            />
          </pattern>

          <linearGradient id="golden-rim-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E6D2B5" />
            <stop offset="35%" stopColor="#D1BB9E" />
            <stop offset="70%" stopColor="#E8D6BC" />
            <stop offset="100%" stopColor="#D1BB9E" />
          </linearGradient>
        </defs>

        <LanternSupportPole />
        <HangingLantern x={1236} anchorY={22} cordLength={36} scale={0.74} swayClass="animate-lantern-gentle" />
        <HangingLantern x={1288} anchorY={22} cordLength={22} scale={0.84} swayClass="animate-lantern-medium" />
        <HangingLantern x={1344} anchorY={22} cordLength={46} scale={1.05} swayClass="animate-lantern-slow" />

        <CrescentFinial cx={56} cy={166} scale={0.68} />
        <circle cx={84} cy={107} r="2.5" fill="#D1BB9E" />
        <CrescentFinial cx={190} cy={72} scale={1.15} />
        <circle cx={295} cy={123} r="2" fill="#D1BB9E" />
        <CrescentFinial cx={322} cy={184} scale={0.68} />
        <CrescentFinial cx={362} cy={210} scale={0.5} />

        <path d={MOSQUE_AND_WAVE_PATH} fill="#044f4f" />
        <path d={MOSQUE_AND_WAVE_PATH} fill="url(#footer-islamic-arabesque-crest)" />
        <path
          d={MOSQUE_GOLDEN_RIM_PATH}
          fill="none"
          stroke="url(#golden-rim-gradient)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function FooterArabesquePattern() {
  return (
    <div
      className="absolute inset-0 pointer-events-none opacity-90"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id="footer-islamic-arabesque-body"
            x="0"
            y="0"
            width="56"
            height="56"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M28 3 L35 21 L53 28 L35 35 L28 53 L21 35 L3 28 L21 21 Z"
              fill="none"
              stroke="#D1BB9E"
              strokeWidth="0.7"
              strokeOpacity="0.11"
            />
            <rect
              x="12"
              y="12"
              width="32"
              height="32"
              fill="none"
              stroke="#D1BB9E"
              strokeWidth="0.55"
              strokeOpacity="0.08"
              transform="rotate(45 28 28)"
            />
            <circle
              cx="28"
              cy="28"
              r="4.5"
              fill="none"
              stroke="#D1BB9E"
              strokeWidth="0.55"
              strokeOpacity="0.1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#footer-islamic-arabesque-body)" />
      </svg>
    </div>
  );
}
