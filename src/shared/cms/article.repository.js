/**
 * @fileoverview Article & Category CMS repository for Sanity GROQ queries
 * with deterministic fallback datasets and strict chronological sorting.
 */
import { hasSanityConfig, sanityFetch } from "@/lib/sanity";
import { sortArticlesChronologically } from "@/utils/articleRanking.utils";
import {
  PAGINATION_LIMITS,
  SEARCH_CONSTRAINTS,
} from "@shared/constants/app.constants";
import { POST_CARD_FIELDS, POST_DETAIL_FIELDS } from "./projections.groq";
import { MOCK_CATEGORIES, MOCK_POSTS } from "./fallback.fixtures";

const MIN_OFFSET = 0;

function logCmsFallback(operation, error) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[cms:articles] ${operation} failed, using fallback:`, error);
  }
}

/**
 * Deduplicates article or category records by `slug` (falling back to `_id`).
 *
 * @template {{ slug?: string, _id?: string }} T
 * @param {T[]} items
 * @returns {T[]}
 */
export function deduplicateBySlug(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  return items.filter((item) => {
    const key = item?.slug || item?._id;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Formats an optional `[start, end]` tuple into a GROQ slice expression.
 *
 * @param {[number, number]} [range]
 * @returns {string}
 */
function toGroqSlice(range) {
  return Array.isArray(range) && range.length === 2
    ? `[${range[0]}...${range[1]}]`
    : "[]";
}

function filterFallbackByCategory(categorySlug) {
  if (!categorySlug) return MOCK_POSTS;
  return MOCK_POSTS.filter(
    (post) =>
      post.category?.slug === categorySlug ||
      post.categories?.some((category) => category.slug === categorySlug)
  );
}

/**
 * Fetches editorially recommended articles.
 *
 * @param {boolean} [preview=false]
 * @param {[number, number]} [range]
 * @returns {Promise<import("@shared/types/domain.types.js").ArticleSummary[]>}
 */
export async function getRecommendedPost(preview = false, range) {
  const sliceStart = range ? range[0] : 0;
  const sliceEnd = range ? range[1] : MOCK_POSTS.length;
  const fallback = () =>
    deduplicateBySlug(
      MOCK_POSTS.filter((p) => p.recommended).slice(sliceStart, sliceEnd)
    );

  if (!hasSanityConfig) return fallback();

  try {
    const query = `*[_type == "post" && recommended] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc) {
      ${POST_CARD_FIELDS}
    } ${toGroqSlice(range)}`;
    const posts = await sanityFetch({
      query,
      tags: ["post", "recommended"],
      preview,
    });
    return deduplicateBySlug(posts);
  } catch (error) {
    logCmsFallback("getRecommendedPost", error);
    return fallback();
  }
}

/**
 * Fetches featured articles for hero and trending rails.
 *
 * @param {boolean} [preview=false]
 * @param {[number, number]} [range]
 * @returns {Promise<import("@shared/types/domain.types.js").ArticleSummary[]>}
 */
export async function getFeaturedPost(preview = false, range) {
  const sliceStart = range ? range[0] : 0;
  const sliceEnd = range ? range[1] : MOCK_POSTS.length;
  const fallback = () =>
    deduplicateBySlug(
      MOCK_POSTS.filter((p) => p.featured).slice(sliceStart, sliceEnd)
    );

  if (!hasSanityConfig) return fallback();

  try {
    const query = `*[_type == "post" && featured] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc) {
      ${POST_CARD_FIELDS}
    } ${toGroqSlice(range)}`;
    const posts = await sanityFetch({
      query,
      tags: ["post", "featured"],
      preview,
    });
    return deduplicateBySlug(posts);
  } catch (error) {
    logCmsFallback("getFeaturedPost", error);
    return fallback();
  }
}

/**
 * Fetches the editorial category list.
 *
 * @param {boolean} [preview=false]
 * @returns {Promise<Array<{_id: string, title: string, slug: string}>>}
 */
export async function getCategoryList(preview = false) {
  if (!hasSanityConfig) return MOCK_CATEGORIES;

  try {
    const query = `*[_type == "category"] | order(_createdAt desc, title asc) {
      _id,
      title,
      'slug': slug.current
    }`;
    const categories = await sanityFetch({
      query,
      tags: ["category"],
      preview,
    });
    return deduplicateBySlug(categories);
  } catch (error) {
    logCmsFallback("getCategoryList", error);
    return [];
  }
}

/**
 * Fetches a single draft/preview article by slug.
 *
 * @param {string} slug
 * @returns {Promise<import("@shared/types/domain.types.js").ArticleDetail|null>}
 */
export async function getPreviewPostBySlug(slug) {
  if (!hasSanityConfig) {
    return MOCK_POSTS.find((p) => p.slug === slug) || MOCK_POSTS[0];
  }
  try {
    const result = await sanityFetch({
      query: `*[_type == "post" && slug.current == $slug] | order(publishedAt desc){
        ${POST_DETAIL_FIELDS}
        body
      }`,
      params: { slug },
      tags: ["post", `post:${slug}`],
      preview: true,
    });
    return result?.[0] || null;
  } catch (error) {
    logCmsFallback("getPreviewPostBySlug", error);
    return MOCK_POSTS.find((p) => p.slug === slug) || null;
  }
}

/**
 * Fetches all published post slugs for static path generation & sitemaps.
 *
 * @returns {Promise<Array<{slug: string}>>}
 */
export async function getAllPostsWithSlug() {
  if (!hasSanityConfig) {
    return MOCK_POSTS.map((post) => ({ slug: post.slug }));
  }
  try {
    const data = await sanityFetch({
      query: `*[_type == "post" && defined(slug.current)]{ 'slug': slug.current }`,
      tags: ["post"],
    });
    return data || [];
  } catch (error) {
    logCmsFallback("getAllPostsWithSlug", error);
    return MOCK_POSTS.map((post) => ({ slug: post.slug }));
  }
}

/**
 * Fetches paginated posts with optional category filtering using lean card projections.
 *
 * @param {boolean} [preview=false]
 * @param {number|string} [offset]
 * @param {number|string} [limit]
 * @param {string} [category]
 * @returns {Promise<import("@shared/types/domain.types.js").PaginatedArticlesResponse & { length: number }>}
 */
export async function getAllPosts(preview = false, offset, limit, category) {
  let offsetValue = parseInt(String(offset ?? ""), 10);
  let limitValue = parseInt(String(limit ?? ""), 10);

  if (!offsetValue || offsetValue < MIN_OFFSET) offsetValue = MIN_OFFSET;
  if (
    !limitValue ||
    limitValue <= MIN_OFFSET ||
    limitValue > PAGINATION_LIMITS.MAX_API_LIMIT
  ) {
    limitValue = PAGINATION_LIMITS.MAX_API_LIMIT;
  }

  const getFallbackResult = () => {
    const filtered = filterFallbackByCategory(category);
    const sorted = sortArticlesChronologically(filtered);
    const sliced = sorted.slice(offsetValue, offsetValue + limitValue + 1);
    const isPaginate = sliced.length > limitValue;
    const pageItems = sliced.slice(0, limitValue);
    return {
      data: deduplicateBySlug(pageItems),
      isPaginate,
      offset: offsetValue + limitValue,
      length: pageItems.length,
    };
  };

  if (!hasSanityConfig) {
    return getFallbackResult();
  }

  try {
    const categoryClause = category
      ? `&& $category in (categories[]->slug.current)`
      : "";
    const range = `[${offsetValue}...${offsetValue + limitValue + 1}]`;
    const query = `*[_type == "post" ${categoryClause}] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc) {
      ${POST_CARD_FIELDS}
    } ${range}`;

    const tags = category
      ? ["post", "category", `category:${category}`]
      : ["post"];

    const results =
      (await sanityFetch({
        query,
        params: category ? { category } : {},
        tags,
        preview,
      })) || [];

    const totalPosts = results.length;
    results.splice(limitValue);
    const isPaginate = totalPosts > limitValue;

    return {
      data: sortArticlesChronologically(deduplicateBySlug(results)),
      isPaginate,
      offset: offsetValue + limitValue,
      length: results.length,
    };
  } catch (error) {
    logCmsFallback("getAllPosts", error);
    return getFallbackResult();
  }
}

/**
 * Fetches posts matching a specific category slug together with total count.
 *
 * @param {boolean} preview
 * @param {string} category
 * @param {[number, number]} [range]
 * @returns {Promise<{length: number, data: import("@shared/types/domain.types.js").ArticleSummary[]}>}
 */
export async function getAllPostsByCategory(preview, category, range) {
  const sliceStart = range ? range[0] : 0;
  const sliceEnd = range ? range[1] : MOCK_POSTS.length;

  const getFallback = () => {
    const filtered = filterFallbackByCategory(category);
    const list = sortArticlesChronologically(
      filtered.length > 0 ? filtered : MOCK_POSTS
    );
    return {
      length: list.length,
      data: deduplicateBySlug(list.slice(sliceStart, sliceEnd)),
    };
  };

  if (!hasSanityConfig) {
    return getFallback();
  }

  try {
    const filter = `_type == "post" && $category in (categories[]->slug.current)`;
    const query = `{
      "data": *[${filter}] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc){
        ${POST_CARD_FIELDS}
      } ${toGroqSlice(range)},
      "length": count(*[${filter}])
    }`;

    const results = await sanityFetch({
      query,
      params: { category },
      tags: ["post", "category", `category:${category}`],
      preview,
    });
    return {
      length: results?.length || 0,
      data: sortArticlesChronologically(deduplicateBySlug(results?.data || [])),
    };
  } catch (error) {
    logCmsFallback("getAllPostsByCategory", error);
    return getFallback();
  }
}

/**
 * Fetches an article detail record alongside up to four related recent articles.
 *
 * @param {string} slug
 * @param {boolean} [preview=false]
 * @returns {Promise<{post: import("@shared/types/domain.types.js").ArticleDetail|null, morePosts: import("@shared/types/domain.types.js").ArticleSummary[]}>}
 */
export async function getPostAndMorePosts(slug, preview = false) {
  const getFallback = () => {
    const post = MOCK_POSTS.find((p) => p.slug === slug) || MOCK_POSTS[0];
    const morePosts = MOCK_POSTS.filter((p) => p.slug !== post.slug).slice(0, 4);
    return { post, morePosts: deduplicateBySlug(morePosts) };
  };

  if (!hasSanityConfig) {
    return getFallback();
  }

  try {
    const [post, morePosts] = await Promise.all([
      sanityFetch({
        query: `*[_type == "post" && slug.current == $slug] | order(_updatedAt desc) {
          ${POST_DETAIL_FIELDS}
          body,
          'comments': *[
            _type == "comment" &&
            post._ref == ^._id &&
            approved == true
          ] {
            _id,
            name,
            email,
            comment,
            _createdAt
          }
        }`,
        params: { slug },
        tags: ["post", `post:${slug}`],
        preview,
      }).then((res) => res?.[0]),
      sanityFetch({
        query: `*[_type == "post" && slug.current != $slug] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc){
          ${POST_CARD_FIELDS}
        }[0...4]`,
        params: { slug },
        tags: ["post"],
        preview,
      }),
    ]);
    return { post: post || null, morePosts: deduplicateBySlug(morePosts || []) };
  } catch (error) {
    logCmsFallback("getPostAndMorePosts", error);
    return getFallback();
  }
}

/**
 * Searches published articles across title, excerpt, and category fields.
 * Wildcard `*` characters are stripped before parameterizing the GROQ match query.
 *
 * @param {string} searchQuery
 * @param {boolean} [preview=false]
 * @returns {Promise<import("@shared/types/domain.types.js").ArticleSummary[]>}
 */
export async function searchPosts(searchQuery, preview = false) {
  const cleaned =
    typeof searchQuery === "string"
      ? searchQuery
          .replace(/\*/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, SEARCH_CONSTRAINTS.MAX_QUERY_LENGTH)
      : "";
  if (!cleaned) return [];

  const getFallback = () => {
    const q = cleaned.toLowerCase();
    return sortArticlesChronologically(
      deduplicateBySlug(
        MOCK_POSTS.filter(
          (p) =>
            p.title?.toLowerCase().includes(q) ||
            p.excerpt?.toLowerCase().includes(q) ||
            p.category?.title?.toLowerCase().includes(q)
        )
      )
    );
  };

  if (!hasSanityConfig) {
    return getFallback();
  }

  try {
    const query = `*[_type == "post" && (title match $searchQuery || excerpt match $searchQuery)] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc) {
      ${POST_CARD_FIELDS}
    }[0...20]`;

    const results = await sanityFetch({
      query,
      params: {
        searchQuery: `*${cleaned}*`,
      },
      tags: ["post"],
      preview,
    });
    return sortArticlesChronologically(deduplicateBySlug(results || []));
  } catch (error) {
    logCmsFallback("searchPosts", error);
    return getFallback();
  }
}
