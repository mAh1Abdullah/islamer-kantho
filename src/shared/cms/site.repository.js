/**
 * @fileoverview Site Settings, Editorial Pages, and Gallery Media CMS repository.
 */
import { hasSanityConfig, sanityFetch } from "@/lib/sanity";
import {
  DEFAULT_PINNED_LINKS,
  DEFAULT_SIDEBAR_FEATURE_BANNER,
} from "@features/widgets/constants/widgetDefaults";
import { MOCK_GALLERIES, MOCK_PAGES } from "./fallback.fixtures";

function logSiteCmsFallback(operation, error) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[cms:site] ${operation} failed, using fallback:`, error);
  }
}

/**
 * Fetches all gallery media items ordered newest first.
 *
 * @param {boolean} [preview=false]
 * @returns {Promise<import("@shared/types/domain.types.js").GalleryItem[]>}
 */
export async function getAllGalleries(preview = false) {
  if (!hasSanityConfig) {
    return MOCK_GALLERIES;
  }
  try {
    const query = `*[_type == "gallery"] | order(_createdAt desc) {
      _id,
      title,
      'slug': slug.current,
      mediaType,
      caption,
      videoUrl,
      'image': image.asset->url
    }`;
    return (
      (await sanityFetch({
        query,
        tags: ["gallery"],
        preview,
      })) || MOCK_GALLERIES
    );
  } catch (error) {
    logSiteCmsFallback("getAllGalleries", error);
    return MOCK_GALLERIES;
  }
}

/**
 * Fetches a single gallery item by slug.
 *
 * @param {string} slug
 * @param {boolean} [preview=false]
 * @returns {Promise<import("@shared/types/domain.types.js").GalleryItem|null>}
 */
export async function getGalleryBySlug(slug, preview = false) {
  if (!hasSanityConfig) {
    return MOCK_GALLERIES.find((g) => g.slug === slug) || MOCK_GALLERIES[0];
  }
  try {
    const query = `*[_type == "gallery" && slug.current == $slug][0] {
      _id,
      title,
      'slug': slug.current,
      mediaType,
      caption,
      videoUrl,
      'image': image.asset->url
    }`;
    return await sanityFetch({
      query,
      params: { slug },
      tags: ["gallery", `gallery:${slug}`],
      preview,
    });
  } catch (error) {
    logSiteCmsFallback("getGalleryBySlug", error);
    return MOCK_GALLERIES.find((g) => g.slug === slug) || MOCK_GALLERIES[0];
  }
}

/**
 * Fetches a static editorial page by slug.
 *
 * @param {string} slug
 * @param {boolean} [preview=false]
 * @returns {Promise<Record<string, any>|null>}
 */
export async function getPageBySlug(slug, preview = false) {
  const fallbackPage = MOCK_PAGES.find((p) => p.slug === slug) || null;
  if (!hasSanityConfig) return fallbackPage;
  try {
    const query = `*[_type == "page" && slug.current == $slug][0] {
      _id,
      title,
      'slug': slug.current,
      body,
      'seo': seo {
        metaTitle,
        metaDescription,
        keywords,
        'ogImageUrl': ogImage.asset->url,
        noIndex
      }
    }`;
    return (
      (await sanityFetch({
        query,
        params: { slug },
        tags: ["page", `page:${slug}`],
        preview,
      })) || fallbackPage
    );
  } catch (error) {
    logSiteCmsFallback("getPageBySlug", error);
    return fallbackPage;
  }
}

/**
 * Fetches all static page slugs for Next.js static path generation.
 *
 * @param {boolean} [preview=false]
 * @returns {Promise<Array<{slug: string}>>}
 */
export async function getAllPagesWithSlug(preview = false) {
  if (!hasSanityConfig) {
    return MOCK_PAGES.map((p) => ({ slug: p.slug }));
  }
  try {
    const query = `*[_type == "page" && defined(slug.current)] { 'slug': slug.current }`;
    return (
      (await sanityFetch({
        query,
        tags: ["page"],
        preview,
      })) || MOCK_PAGES.map((p) => ({ slug: p.slug }))
    );
  } catch (error) {
    logSiteCmsFallback("getAllPagesWithSlug", error);
    return MOCK_PAGES.map((p) => ({ slug: p.slug }));
  }
}

/**
 * Fetches global navigation menus, feature banner, and pinned links configuration.
 *
 * @param {boolean} [preview=false]
 * @returns {Promise<import("@shared/types/domain.types.js").SiteSettings>}
 */
export async function getSiteSettings(preview = false) {
  const fallbackSettings = {
    sidebarFeatureBanner: DEFAULT_SIDEBAR_FEATURE_BANNER,
    pinnedLinks: DEFAULT_PINNED_LINKS,
  };

  if (!hasSanityConfig) return fallbackSettings;
  try {
    const query = `*[_type == "siteSettings"][0] {
      primaryMenu[] {
        title,
        url
      },
      sidebarMenu[] {
        title,
        color,
        items[] {
          title,
          url
        }
      },
      sidebarFeatureBanner {
        enabled,
        kicker,
        title,
        description,
        ctaText,
        ctaUrl,
        image
      },
      pinnedLinks[] {
        _key,
        name,
        nameEn,
        url,
        domain,
        category,
        categoryLabel,
        description,
        logo
      }
    }`;
    const result = await sanityFetch({
      query,
      tags: ["siteSettings"],
      preview,
    });
    if (!result) return fallbackSettings;
    return {
      ...result,
      sidebarFeatureBanner:
        result.sidebarFeatureBanner || DEFAULT_SIDEBAR_FEATURE_BANNER,
      pinnedLinks:
        Array.isArray(result.pinnedLinks) && result.pinnedLinks.length > 0
          ? result.pinnedLinks
          : DEFAULT_PINNED_LINKS,
    };
  } catch (error) {
    logSiteCmsFallback("getSiteSettings", error);
    return fallbackSettings;
  }
}
