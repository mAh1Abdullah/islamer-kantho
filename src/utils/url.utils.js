const ALLOWED_LINK_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);
const ALLOWED_MEDIA_PROTOCOLS = new Set(["http:", "https:"]);
const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;

/**
 * Validates and sanitizes an external or internal link URL.
 * Blocks javascript:, data:, vbscript:, protocol-relative //, and control characters.
 *
 * @param {string} rawUrl
 * @param {{ fallback?: string, allowRelative?: boolean, allowMailto?: boolean }} [options]
 * @returns {string}
 */
export function sanitizeHref(
  rawUrl,
  { fallback = "#", allowRelative = true, allowMailto = true } = {}
) {
  if (typeof rawUrl !== "string" || CONTROL_CHAR_REGEX.test(rawUrl)) return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;

  if (allowRelative && (trimmed.startsWith("/") || trimmed.startsWith("#"))) {
    if (trimmed.startsWith("//")) return fallback;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_LINK_PROTOCOLS.has(parsed.protocol)) {
      return fallback;
    }
    if (
      !allowMailto &&
      (parsed.protocol === "mailto:" || parsed.protocol === "tel:")
    ) {
      return fallback;
    }
    return parsed.href;
  } catch {
    return fallback;
  }
}

/**
 * Validates and sanitizes media/audio/image URLs (allowing only http:, https:, or safe relative /paths).
 *
 * @param {string} rawUrl
 * @returns {string} Empty string if invalid/unsafe.
 */
export function sanitizeMediaUrl(rawUrl) {
  if (typeof rawUrl !== "string" || CONTROL_CHAR_REGEX.test(rawUrl)) return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//")) return "";
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    return ALLOWED_MEDIA_PROTOCOLS.has(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

/**
 * Serializes JSON-LD safely for inline <script type="application/ld+json">,
 * escaping `<` and line separators to prevent script-tag breakout.
 *
 * @param {unknown} data
 * @returns {string}
 */
export function safeJsonLdStringify(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Validates that a dynamic slug segment is safe for route construction and revalidation
 * (supports Unicode/Bengali slugs while rejecting path traversal, slashes, query strings, and control chars).
 *
 * @param {unknown} segment
 * @returns {boolean}
 */
export function isSafeRouteSegment(segment) {
  if (typeof segment !== "string" || CONTROL_CHAR_REGEX.test(segment)) return false;
  const trimmed = segment.trim();
  if (!trimmed || trimmed.length > 200) return false;
  if (trimmed === "." || trimmed === ".." || trimmed.includes("..")) return false;
  if (/[\/\\?#\s]/.test(trimmed)) {
    return false;
  }
  return true;
}
