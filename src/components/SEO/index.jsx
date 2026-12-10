import Head from "next/head";
import { memo } from "react";
import { safeJsonLdStringify } from "@/utils/url.utils";

import { SITE_CONFIG } from "@shared/constants/app.constants";

const SEO = ({
  title,
  description,
  keywords,
  canonicalUrl,
  ogType = "website",
  ogImage,
  publishedTime,
  modifiedTime,
  authorName,
  categoryName,
  jsonLd,
  noindex = false,
  noIndex = false,
}) => {
  const fullTitle = title
    ? `${title} | ${SITE_CONFIG.siteName}`
    : SITE_CONFIG.defaultTitle;

  const metaDescription = description || SITE_CONFIG.defaultDescription;
  const shouldNoIndex = Boolean(noindex || noIndex);

  // Format canonical URL
  let fullCanonicalUrl = SITE_CONFIG.domain;
  if (canonicalUrl) {
    fullCanonicalUrl = canonicalUrl.startsWith("http")
      ? canonicalUrl
      : `${SITE_CONFIG.domain}${canonicalUrl.startsWith("/") ? "" : "/"}${canonicalUrl}`;
  }

  // Format image URL
  let fullOgImage = SITE_CONFIG.defaultOgImage;
  if (ogImage) {
    fullOgImage = ogImage.startsWith("http")
      ? ogImage
      : `${SITE_CONFIG.domain}${ogImage.startsWith("/") ? "" : "/"}${ogImage}`;
  }

  return (
    <Head>
      {/* Basic Metadata */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={fullCanonicalUrl} />

      {shouldNoIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta
          name="robots"
          content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        />
      )}

      {/* Open Graph / Facebook */}
      <meta property="og:site_name" content={SITE_CONFIG.siteName} />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title || SITE_CONFIG.siteName} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={fullCanonicalUrl} />
      <meta property="og:image" content={fullOgImage} />
      <meta property="og:locale" content={SITE_CONFIG.locale} />

      {ogType === "article" && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {ogType === "article" && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}
      {ogType === "article" && authorName && (
        <meta property="article:author" content={authorName} />
      )}
      {ogType === "article" && categoryName && (
        <meta property="article:section" content={categoryName} />
      )}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={SITE_CONFIG.twitterHandle} />
      <meta name="twitter:title" content={title || SITE_CONFIG.siteName} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={fullOgImage} />

      {/* Structured Data (LD+JSON) */}
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
        />
      )}
    </Head>
  );
};

export default memo(SEO);
export { SITE_CONFIG };
