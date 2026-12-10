import { isValid, parseISO } from "date-fns";

const DHAKA_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

/**
 * Formats an ISO-8601 date string into a semantic <time> element in Asia/Dhaka timezone.
 * @param {string} dateString - ISO-8601 date string.
 * @returns {JSX.Element|string} Rendered <time> element or "No date" fallback.
 */
export const dateFormatter = (dateString) => {
  if (!dateString || typeof dateString !== "string") {
    return "No date";
  }
  const date = parseISO(dateString);
  if (!isValid(date)) {
    return "No date";
  }
  return <time dateTime={dateString}>{DHAKA_DATE_FORMATTER.format(date)}</time>;
};

/**
 * Resolves the most recent timestamp from an article date object (preferring updatedAt over createdAt).
 * @param {{updatedAt?: string, createdAt?: string}} [dateObj] - Article date metadata object.
 * @returns {JSX.Element|string} Formatted date element.
 */
export const getFinalDate = (dateObj) => {
  if (dateObj?.updatedAt) {
    return dateFormatter(dateObj.updatedAt);
  }

  return dateFormatter(dateObj?.createdAt);
};