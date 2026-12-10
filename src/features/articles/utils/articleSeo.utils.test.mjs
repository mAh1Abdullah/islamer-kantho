import test from "node:test";
import assert from "node:assert/strict";
import { buildArticleJsonLd } from "./articleSeo.utils.js";

test("buildArticleJsonLd returns null when post or slug is missing", () => {
  assert.equal(
    buildArticleJsonLd({
      post: null,
      articleUrl: "https://islamerkantho.org/article/missing",
      imageUrl: "",
      publishedDateIso: undefined,
      modifiedDateIso: undefined,
    }),
    null
  );

  assert.equal(
    buildArticleJsonLd({
      post: { title: "No Slug" },
      articleUrl: "https://islamerkantho.org/article/none",
      imageUrl: "",
      publishedDateIso: undefined,
      modifiedDateIso: undefined,
    }),
    null
  );
});

test("buildArticleJsonLd constructs BlogPosting JSON-LD with author or organization fallback", () => {
  const withAuthor = buildArticleJsonLd({
    post: {
      slug: "taqwa-guide",
      title: "তাকওয়ার গুরুত্ব",
      excerpt: "কুরআন ও সুন্নাহর আলোকে তাকওয়া",
      author: { name: "মাওলানা আহমদ" },
    },
    articleUrl: "https://islamerkantho.org/article/taqwa-guide",
    imageUrl: "https://islamerkantho.org/img/cover.jpg",
    publishedDateIso: "2026-12-01T10:00:00Z",
    modifiedDateIso: "2026-12-02T12:00:00Z",
  });

  assert.equal(withAuthor["@type"], "BlogPosting");
  assert.equal(withAuthor["@id"], "https://islamerkantho.org/article/taqwa-guide#article");
  assert.deepEqual(withAuthor.author, {
    "@type": "Person",
    name: "মাওলানা আহমদ",
  });
  assert.deepEqual(withAuthor.image, ["https://islamerkantho.org/img/cover.jpg"]);

  const withoutAuthor = buildArticleJsonLd({
    post: { slug: "editorial", title: "সম্পাদকীয়" },
    articleUrl: "https://islamerkantho.org/article/editorial",
    imageUrl: "",
    publishedDateIso: undefined,
    modifiedDateIso: undefined,
  });

  assert.equal(withoutAuthor.author["@type"], "Organization");
  assert.equal(withoutAuthor.image, undefined);
});
