import test from "node:test";
import assert from "node:assert/strict";
import {
  deduplicateBySlug,
  getAllPosts,
  getFeaturedPost,
  getRecommendedPost,
  getPostAndMorePosts,
  searchPosts,
} from "./article.repository.js";

test("deduplicateBySlug removes duplicate slugs while preserving first entry order", () => {
  const result = deduplicateBySlug([
    { slug: "alpha", title: "First" },
    { slug: "beta", title: "Second" },
    { slug: "alpha", title: "Duplicate" },
    { title: "Missing key" },
  ]);
  assert.deepEqual(
    result.map((item) => item.title),
    ["First", "Second"]
  );
});

test("getAllPosts paginates fallback articles in strict chronological order", async () => {
  const page1 = await getAllPosts(false, 0, 5);
  assert.equal(page1.data.length, 5);
  assert.equal(page1.isPaginate, true);
  assert.equal(page1.offset, 5);

  const page2 = await getAllPosts(false, 5, 5);
  assert.equal(page2.data.length, 4);
  assert.equal(page2.isPaginate, false);

  assert.ok(
    Date.parse(page1.data[0].publishedAt) >= Date.parse(page1.data[1].publishedAt)
  );
});

test("getFeaturedPost and getRecommendedPost respect slice ranges", async () => {
  const featured = await getFeaturedPost(false, [0, 3]);
  const recommended = await getRecommendedPost(false, [0, 4]);
  assert.equal(featured.length, 3);
  assert.equal(recommended.length, 4);
});

test("getPostAndMorePosts resolves target post and excludes it from related posts", async () => {
  const { post, morePosts } = await getPostAndMorePosts(
    "history-of-hadith-preservation"
  );
  assert.equal(post?.slug, "history-of-hadith-preservation");
  assert.ok(morePosts.length > 0);
  assert.equal(
    morePosts.some((item) => item.slug === "history-of-hadith-preservation"),
    false
  );
});

test("searchPosts strips GROQ wildcards and returns empty list for blank queries", async () => {
  assert.deepEqual(await searchPosts("   ***   "), []);
  const results = await searchPosts("তাকওয়া*");
  assert.ok(results.length >= 1);
});
