/**
 * @fileoverview Archive route displaying all articles chronologically with category filters.
 */
import SEO, { SITE_CONFIG } from "@/components/SEO";
import Layout from "@/components/Layout";
import ArticlePreviewGrid from "@/components/Block/ArticlePreviewGrid";
import BlockPageHeader from "@/components/Block/BlockPageHeader";
import { getAllPosts } from "@shared/cms/article.repository";
import { getSiteSettings } from "@shared/cms/site.repository";
import { PAGINATION_LIMITS } from "@shared/constants/app.constants";
import { usePaginatedArticles } from "@features/articles/hooks/usePaginatedArticles";

const ARCHIVE_URL = `${SITE_CONFIG.domain}/archive`;

const ARCHIVE_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": ARCHIVE_URL,
    "url": ARCHIVE_URL,
    "name": `আর্কাইভ | ${SITE_CONFIG.siteName}`,
    "description": `ইসলামের কন্ঠ পত্রিকার সকল প্রবন্ধ ও লেখালেখির সংগ্রহশালা।`,
    "isPartOf": {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.domain}/#website`,
      "name": SITE_CONFIG.siteName,
      "url": SITE_CONFIG.domain,
    },
    "inLanguage": "bn",
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "প্রচ্ছদ",
        "item": SITE_CONFIG.domain,
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "আর্কাইভ",
        "item": ARCHIVE_URL,
      },
    ],
  },
];

export default function ArchivePage({ data, settings, preview }) {
  const { articles, isPaginate, offset, loading, loadMore } =
    usePaginatedArticles({
      initialPosts: data?.data || [],
      initialIsPaginate: Boolean(data?.isPaginate),
      initialOffset: data?.offset ?? PAGINATION_LIMITS.ARCHIVE_PAGE,
      pageSize: PAGINATION_LIMITS.ARCHIVE_PAGE,
    });

  return (
    <>
      <SEO
        title="আর্কাইভ"
        description={`ইসলামের কন্ঠ পত্রিকার সকল প্রবন্ধ ও লেখালেখির সংগ্রহশালা - ${SITE_CONFIG.siteName}`}
        canonicalUrl="/archive"
        jsonLd={ARCHIVE_JSON_LD}
      />

      <Layout preview={preview} settings={settings}>
        <BlockPageHeader
          title="আর্কাইভ"
          subtitle="ইসলামের কন্ঠ পত্রিকার সকল প্রবন্ধ ও লেখালেখির সংগ্রহশালা"
        />
        <section className="w-full py-10 md:py-14">
          <div className="container">
            <ArticlePreviewGrid
              title="প্রবন্ধ সংগ্রহশালা"
              subtitle="বিভাগ অনুযায়ী প্রবন্ধ ফিল্টার করুন অথবা নিচে স্ক্রল করে আরও পড়ুন"
              posts={articles}
              isPaginate={isPaginate}
              initialOffset={offset}
              pageSize={PAGINATION_LIMITS.ARCHIVE_PAGE}
              showCategoryFilter={true}
              loading={loading}
              onLoadMore={loadMore}
            />
          </div>
        </section>
      </Layout>
    </>
  );
}

export async function getServerSideProps({ res }) {
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );

  const preview = false;
  const articles = await getAllPosts(false, 0, PAGINATION_LIMITS.ARCHIVE_PAGE);
  const settings = await getSiteSettings(false);

  return {
    props: { data: articles, settings, preview },
  };
}
