/**
 * @fileoverview Category archive route displaying chronologically ordered articles within a category.
 */
import SEO, { SITE_CONFIG } from "@/components/SEO";
import Layout from "@/components/Layout";
import ArticlePreviewGrid from "@/components/Block/ArticlePreviewGrid";
import BlockPageHeader from "@/components/Block/BlockPageHeader";
import { getAllPosts } from "@shared/cms/article.repository";
import { getSiteSettings } from "@shared/cms/site.repository";
import { PAGINATION_LIMITS } from "@shared/constants/app.constants";
import { usePaginatedArticles } from "@features/articles/hooks/usePaginatedArticles";

export default function CategoryArchivePage({ data, slug, settings, preview }) {
  const { articles, isPaginate, offset, loading, loadMore } =
    usePaginatedArticles({
      initialPosts: data?.data || [],
      initialIsPaginate: Boolean(data?.isPaginate),
      initialOffset: data?.offset ?? PAGINATION_LIMITS.ARCHIVE_PAGE,
      pageSize: PAGINATION_LIMITS.ARCHIVE_PAGE,
      categorySlug: slug,
    });

  const categoryTitle =
    articles?.[0]?.category?.title ||
    articles?.[0]?.categories?.[0]?.title ||
    slug ||
    "ক্যাটাগরি";

  const categoryUrl = `${SITE_CONFIG.domain}/category/${slug}`;

  const categoryJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": categoryUrl,
      "url": categoryUrl,
      "name": `${categoryTitle} | ${SITE_CONFIG.siteName}`,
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
          "name": categoryTitle,
          "item": categoryUrl,
        },
      ],
    },
  ];

  return (
    <>
      <SEO
        title={categoryTitle}
        description={`${categoryTitle} বিভাগের সর্বাধুনিক প্রবন্ধ, গবেষণা ও নিবন্ধমালা - ${SITE_CONFIG.siteName}`}
        canonicalUrl={`/category/${slug}`}
        jsonLd={categoryJsonLd}
      />

      <Layout preview={preview} settings={settings}>
        <BlockPageHeader
          title={`বিভাগ: ${categoryTitle}`}
          subtitle={`${categoryTitle} বিভাগের সর্বাধুনিক প্রবন্ধ, গবেষণা ও নিবন্ধমালা`}
        />
        <section className="w-full py-10 md:py-14">
          <div className="container">
            <ArticlePreviewGrid
              posts={articles}
              isPaginate={isPaginate}
              initialOffset={offset}
              pageSize={PAGINATION_LIMITS.ARCHIVE_PAGE}
              activeCategorySlug={slug}
              showCategoryFilter={false}
              loading={loading}
              onLoadMore={loadMore}
              emptyMessage={`${categoryTitle} বিভাগে এখনো কোনো প্রবন্ধ প্রকাশিত হয়নি।`}
            />
          </div>
        </section>
      </Layout>
    </>
  );
}

export async function getServerSideProps(ctx) {
  ctx.res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  );

  const preview = false;
  const { slug } = ctx.query;
  const articles = await getAllPosts(
    false,
    0,
    PAGINATION_LIMITS.ARCHIVE_PAGE,
    slug
  );
  const settings = await getSiteSettings(false);

  return {
    props: { data: articles, slug, settings, preview },
  };
}
