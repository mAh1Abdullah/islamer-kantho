import { isValid, parseISO } from "date-fns";

const DHAKA_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

export default function FormatterDate({ dateString }) {
  if (!dateString || typeof dateString !== "string") {
    return "No date";
  }
  const date = parseISO(dateString);
  if (!isValid(date)) {
    return "No date";
  }
  return <time dateTime={dateString}>{DHAKA_DATE_FORMATTER.format(date)}</time>;
}
