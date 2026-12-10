import test from "node:test";
import assert from "node:assert/strict";
import { formatBanglaDate, gregorianToHijri } from "./banglaDate.utils.js";

test("formatBanglaDate formats dates deterministically in Asia/Dhaka (UTC+6)", () => {
  // 2025-02-20T20:00:00Z is Feb 21, 02:00 AM in Dhaka (UTC+6)
  assert.equal(formatBanglaDate("2025-02-20T20:00:00Z"), "২১ ফেব্রুয়ারি, ২০২৫");
  assert.equal(formatBanglaDate("2025-02-20T08:00:00Z"), "২০ ফেব্রুয়ারি, ২০২৫");
  assert.equal(formatBanglaDate("invalid-date"), "");
  assert.equal(formatBanglaDate(""), "");
});

test("gregorianToHijri returns structured numeric and Bangla month fields", () => {
  const res = gregorianToHijri(new Date("2025-02-20T12:00:00Z"));
  assert.equal(typeof res.day, "number");
  assert.equal(typeof res.monthNumber, "number");
  assert.ok(res.monthName.length > 0);
  assert.ok(res.year >= 1440);
});
