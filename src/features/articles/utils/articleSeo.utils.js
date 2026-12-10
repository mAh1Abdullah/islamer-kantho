/**
 * @fileoverview Structured Schema.org JSON-LD builder for single article pages.
 */
import { SITE_CONFIG } from "@shared/constants/app.constants";

/**
 * Builds the `BlogPosting` Schema.org JSON-LD object for an article page.
 *
 * @param {Object} params
 * @param {import("@shared/types/domain.types.js").ArticleDetail|null} params.post
 * @param {string} params.articleUrl
 * @param {string} params.imageUrl
 * @param {string|undefined} params.publishedDateIso
 * @param {string|undefined} params.modifiedDateIso
 * @returns {Record<string, any>|null}
 */
export function buildArticleJsonLd({
  post,
  articleUrl,
  imageUrl,
  publishedDateIso,
  modifiedDateIso,
}) {
  if (!post?.slug) return null;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    headline: post.title,
    description: post.excerpt || "",
    image: imageUrl ? [imageUrl] : undefined,
    inLanguage: "bn",
    datePublished: publishedDateIso,
    dateModified: modifiedDateIso,
    author: post?.author?.name
      ? {
          "@type": "Person",
          name: post.author.name,
        }
      : {
          "@type": "Organization",
          name: SITE_CONFIG.siteName,
          url: SITE_CONFIG.domain,
        },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.siteName,
      url: SITE_CONFIG.domain,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_CONFIG.domain}/img/branding/favicon.png`,
      },
    },
  };
}
