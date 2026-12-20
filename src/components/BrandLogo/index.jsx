import { memo } from "react";
import PropTypes from "prop-types";
import clsx from "clsx";
import { SITE_CONFIG } from "@shared/constants/app.constants";
import { WORDMARK_PATH, WORDMARK_RIM_OFFSET } from "./logoPaths";

const PALETTES = {
  dark: {
    badgeBg: "bg-[#f2f2ee]",
    badgeRing: "ring-1 ring-secondary/50 shadow-xs",
    wordmarkPrimary: "#FFFFFF",
    wordmarkRim: "#D1BB9E",
    wordmarkRimOpacity: 0.88,
  },
  light: {
    badgeBg: "bg-[#f2f2ee]",
    badgeRing: "ring-1 ring-primary/25 shadow-xs",
    wordmarkPrimary: "#044f4f",
    wordmarkRim: "#A5B5C7",
    wordmarkRimOpacity: 0.95,
  },
};

const VALID_VARIANTS = new Set(["full", "wordmark", "emblem"]);

/**
 * Brand logo for ইসলামের কন্ঠ combining the official illustrated logo mark
 * with the calligraphic Bengali wordmark SVG.
 * Supports full lockup (emblem badge + wordmark), wordmark-only, and
 * emblem-only variants across dark emerald and light themes.
 */
const BrandLogo = ({
  variant = "full",
  theme = "dark",
  className,
  title = "ইসলামের কন্ঠ",
  decorative = false,
  badgeClassName,
  ...rest
}) => {
  const resolvedVariant = VALID_VARIANTS.has(variant) ? variant : "full";
  const palette = PALETTES[theme] || PALETTES.dark;
  const showEmblem = resolvedVariant === "full" || resolvedVariant === "emblem";
  const showWordmark =
    resolvedVariant === "full" || resolvedVariant === "wordmark";

  if (resolvedVariant === "emblem") {
    return (
      <span
        className={clsx(
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl aspect-square select-none",
          palette.badgeBg,
          palette.badgeRing,
          className,
          badgeClassName
        )}
        {...rest}
      >
        <img
          src={SITE_CONFIG.logoPath}
          alt={decorative ? "" : title}
          aria-hidden={decorative ? "true" : undefined}
          decoding="async"
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center gap-2 sm:gap-2.5 select-none",
        className
      )}
      {...rest}
    >
      {showEmblem && (
        <span
          className={clsx(
            "inline-flex h-full aspect-square shrink-0 items-center justify-center overflow-hidden rounded-lg",
            palette.badgeBg,
            palette.badgeRing,
            badgeClassName
          )}
        >
          <img
            src={SITE_CONFIG.logoPath}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="h-full w-full object-contain"
          />
        </span>
      )}

      {showWordmark && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 368 90"
          fill="none"
          role={decorative ? undefined : "img"}
          aria-hidden={decorative ? "true" : undefined}
          aria-label={decorative ? undefined : title}
          className="block h-[82%] w-auto shrink-0"
        >
          {!decorative && title ? <title>{title}</title> : null}
          <g transform="translate(2, 6)">
            <path
              d={WORDMARK_PATH}
              fill={palette.wordmarkRim}
              fillOpacity={palette.wordmarkRimOpacity}
              fillRule="evenodd"
              transform={`translate(${WORDMARK_RIM_OFFSET.dx}, ${WORDMARK_RIM_OFFSET.dy})`}
            />
            <path
              d={WORDMARK_PATH}
              fill={palette.wordmarkPrimary}
              fillRule="evenodd"
            />
          </g>
        </svg>
      )}
    </span>
  );
};

BrandLogo.propTypes = {
  variant: PropTypes.oneOf(["full", "wordmark", "emblem"]),
  theme: PropTypes.oneOf(["dark", "light"]),
  className: PropTypes.string,
  badgeClassName: PropTypes.string,
  title: PropTypes.string,
  decorative: PropTypes.bool,
};

export default memo(BrandLogo);
