import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeHref,
  sanitizeMediaUrl,
  safeJsonLdStringify,
  isSafeRouteSegment,
} from "./url.utils.js";

test("sanitizeHref allows safe web/relative/mailto URLs and blocks dangerous schemes", () => {
  assert.equal(sanitizeHref("https://islamerkantho.org/archive"), "https://islamerkantho.org/archive");
  assert.equal(sanitizeHref("http://www.islamicfoundation.gov.bd"), "http://www.islamicfoundation.gov.bd/");
  assert.equal(sanitizeHref("/article/test-slug"), "/article/test-slug");
  assert.equal(sanitizeHref("#section-1"), "#section-1");
  assert.equal(sanitizeHref("mailto:info@islamerkantho.com"), "mailto:info@islamerkantho.com");

  assert.equal(sanitizeHref("javascript:alert(1)"), "#");
  assert.equal(sanitizeHref("  JaVaScRiPt:alert(1) "), "#");
  assert.equal(sanitizeHref("data:text/html,<script>alert(1)</script>"), "#");
  assert.equal(sanitizeHref("vbscript:msgbox(1)"), "#");
  assert.equal(sanitizeHref("//evil.example.com/phish"), "#");
  assert.equal(sanitizeHref("https://evil.com\n"), "#");
  assert.equal(sanitizeHref("mailto:a@b.com", { allowMailto: false }), "#");
  assert.equal(sanitizeHref("/local", { allowRelative: false }), "#");
});

test("sanitizeMediaUrl allows http/https and safe relative paths only", () => {
  assert.equal(sanitizeMediaUrl("/img/banner.jpg"), "/img/banner.jpg");
  assert.equal(sanitizeMediaUrl("https://cdn.sanity.io/images/abc/prod/x.jpg"), "https://cdn.sanity.io/images/abc/prod/x.jpg");
  assert.equal(sanitizeMediaUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeMediaUrl("data:image/svg+xml,<svg/>"), "");
  assert.equal(sanitizeMediaUrl("//evil.com/x.mp3"), "");
});

test("safeJsonLdStringify escapes </script> sequences cleanly", () => {
  const output = safeJsonLdStringify({
    headline: 'Test </script><script>alert("xss")</script>',
  });
  assert.equal(output.includes("</script>"), false);
  assert.equal(output.includes("\\u003c/script>"), true);
});

test("isSafeRouteSegment supports Bengali/ASCII slugs and blocks traversal", () => {
  assert.equal(isSafeRouteSegment("importance-of-taqwa"), true);
  assert.equal(isSafeRouteSegment("ইসলামি-প্রবন্ধ"), true);
  assert.equal(isSafeRouteSegment("../admin"), false);
  assert.equal(isSafeRouteSegment("foo/bar"), false);
  assert.equal(isSafeRouteSegment("foo?bar=1"), false);
  assert.equal(isSafeRouteSegment(""), false);
});
