/**
 * @fileoverview Centralized JSDoc domain contracts for Islamer Kantho.
 * Import types with `@import` or `@typedef` JSDoc references across features and pages.
 */

/**
 * @typedef {Object} CategoryRef
 * @property {string} [title]
 * @property {string} [slug]
 */

/**
 * @typedef {Object} AuthorRef
 * @property {string} [name]
 * @property {unknown} [picture]
 */

/**
 * @typedef {Object} ArticleDateMeta
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

/**
 * @typedef {Object} ArticleSeoMeta
 * @property {string} [metaTitle]
 * @property {string} [metaDescription]
 * @property {string|string[]} [keywords]
 * @property {string} [ogImageUrl]
 * @property {boolean} [noIndex]
 */

/**
 * @typedef {Object} ArticleReference
 * @property {string} [title]
 * @property {string} [url]
 */

/**
 * @typedef {Object} ArticleSummary
 * @property {string} [_id]
 * @property {string} title
 * @property {string} slug
 * @property {string} [excerpt]
 * @property {unknown} [coverImage]
 * @property {string} [publishedAt]
 * @property {ArticleDateMeta} [date]
 * @property {AuthorRef} [author]
 * @property {CategoryRef} [category]
 * @property {CategoryRef[]} [categories]
 * @property {boolean} [featured]
 * @property {boolean} [recommended]
 * @property {number} [views]
 * @property {number} [likes]
 * @property {number} [commentCount]
 * @property {number} [referenceCount]
 */

/**
 * @typedef {ArticleSummary & {
 *   body?: Array<Record<string, any>>,
 *   seo?: ArticleSeoMeta,
 *   references?: Array<ArticleReference|string>,
 *   referenceLinks?: Array<ArticleReference|string>,
 *   wordCount?: number,
 * }} ArticleDetail
 */

/**
 * @typedef {Object} PaginatedArticlesResponse
 * @property {ArticleSummary[]} data
 * @property {boolean} isPaginate
 * @property {number} offset
 * @property {number} [total]
 */

/**
 * @typedef {Object} PinnedLink
 * @property {string} [_key]
 * @property {string} [id]
 * @property {string} name
 * @property {string} [nameEn]
 * @property {string} url
 * @property {string} [domain]
 * @property {unknown} [logo]
 * @property {string} [description]
 * @property {string} [category]
 */

/**
 * @typedef {Object} SidebarFeatureBannerConfig
 * @property {boolean} [enabled]
 * @property {string} [kicker]
 * @property {string} [title]
 * @property {string} [description]
 * @property {string} [ctaText]
 * @property {string} [ctaUrl]
 * @property {unknown} [image]
 */

/**
 * @typedef {Object} SiteSettings
 * @property {SidebarFeatureBannerConfig} [sidebarFeatureBanner]
 * @property {PinnedLink[]} [pinnedLinks]
 */

/**
 * @typedef {Object} GalleryItem
 * @property {string} [_id]
 * @property {string} [title]
 * @property {string} [slug]
 * @property {"image"|"video"|string} [mediaType]
 * @property {unknown} [image]
 * @property {string} [videoUrl]
 */

/**
 * @typedef {Object} PrayerSchedulePayload
 * @property {string} division
 * @property {string} divisionEn
 * @property {Record<string, string>} timings
 * @property {{ key: string, name: string, time: string }} [nextPrayer]
 * @property {{ gregorian: string, hijri: string }} [dates]
 * @property {string} [source]
 */

/**
 * @typedef {Object} TtsSegment
 * @property {string} id
 * @property {string} blockKey
 * @property {string} anchorId
 * @property {string} label
 * @property {string} text
 * @property {string} type
 */

/**
 * @typedef {Object} TocItem
 * @property {string} id
 * @property {string} blockKey
 * @property {string} anchorId
 * @property {number} [index]
 * @property {string} [bnIndex]
 * @property {boolean} [isHeading]
 * @property {boolean} [isNested]
 * @property {string|number} [level]
 * @property {string} title
 * @property {string} [type]
 */

export {};
