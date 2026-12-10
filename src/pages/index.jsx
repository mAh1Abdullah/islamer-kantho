/**
 * @fileoverview Homepage route combining featured stories, sliders, paginated feed, and sidebar widgets.
 */
import { useMemo } from "react";
import dynamic from "next/dynamic";
import SEO, { SITE_CONFIG } from "@/components/SEO";
import TrendingPosts from "@/components/Block/TrendingPosts";
import HeroBanner from "@/components/HeroBanner";
import Layout from "@/components/Layout";
import ArticlePreviewGrid from "@/components/Block/ArticlePreviewGrid";
import DottedDivider from "@/components/DottedDivider";
import {
  SidebarFeatureBanner,
  ArticleRankingWidget,
  PinnedLinksWidget,
} from "@/components/Widgets";
import {
  getAllPosts,
  getFeaturedPost,
  getRecommendedPost,
} from "@shared/cms/article.repository";
import { getSiteSettings } from "@shared/cms/site.repository";
import { PAGINATION_LIMITS } from "@shared/constants/app.constants";
import { usePaginatedArticles } from "@features/articles/hooks/usePaginatedArticles";

const BlockPostCarSlider = dynamic(
  () => import("@/components/Block/BlockPostCarSlider")
);
const BlockBanner = dynamic(() => import("@/components/Block/BlockBanner"));

const homepageJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_CONFIG.domain}/#website`,
    "url": SITE_CONFIG.domain,
    "name": SITE_CONFIG.siteName,
    "description": SITE_CONFIG.defaultDescription,
    "inLanguage": "bn",
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${SITE_CONFIG.domain}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_CONFIG.domain}/#organization`,
    "name": SITE_CONFIG.siteName,
    "url": SITE_CONFIG.domain,
    "logo": {
      "@type": "ImageObject",
      "url": `${SITE_CONFIG.domain}/img/branding/favicon.png`,
    },
  },
];

export default function Home({
  featuredPosts,
  recommendedPosts,
  allPosts,
  settings,
}) {
  const {
    articles: recentArticles,
    isPaginate,
    offset,
    loading,
    loadMore,
  } = usePaginatedArticles({
    initialPosts: allPosts?.data || [],
    initialIsPaginate: Boolean(allPosts?.isPaginate),
    initialOffset: allPosts?.offset ?? PAGINATION_LIMITS.HOMEPAGE_FEED,
    pageSize: PAGINATION_LIMITS.HOMEPAGE_FEED,
  });

  const rankingPosts = useMemo(() => {
    const merged = [
      ...(Array.isArray(featuredPosts) ? featuredPosts : []),
      ...(Array.isArray(recommendedPosts) ? recommendedPosts : []),
      ...(Array.isArray(recentArticles) ? recentArticles : []),
    ];
    const seen = new Set();
    return merged.filter((item) => {
      const key = item?.slug || item?._id;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [featuredPosts, recommendedPosts, recentArticles]);

  return (
    <>
      <SEO canonicalUrl="/" jsonLd={homepageJsonLd} />

      <Layout settings={settings}>
        <HeroBanner post={featuredPosts?.[0]} />
        <TrendingPosts posts={featuredPosts?.slice(1) || []} />

        {recommendedPosts && (
          <BlockPostCarSlider
            posts={recommendedPosts}
            title="নির্বাচিত লেখাসমুহ"
          />
        )}

        <BlockBanner />
        <DottedDivider />

        <section className="w-full py-10 md:py-14">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 min-w-0">
                <ArticlePreviewGrid
                  title="সাম্প্রতিক লেখাসমূহ"
                  subtitle="ইসলামের কন্ঠে প্রকাশিত সর্বশেষ প্রবন্ধ, তাফসীর, হাদীস ও জীবন জিজ্ঞাসা"
                  posts={recentArticles}
                  isPaginate={isPaginate}
                  initialOffset={offset}
                  pageSize={PAGINATION_LIMITS.HOMEPAGE_FEED}
                  showCategoryFilter={false}
                  variant="feed"
                  loading={loading}
                  onLoadMore={loadMore}
                />
              </div>

              <aside
                aria-label="হোমপেজ সাইডবার উইজেটসমূহ"
                className="lg:col-span-4 w-full min-w-0 space-y-6 lg:sticky lg:top-14"
              >
                <SidebarFeatureBanner banner={settings?.sidebarFeatureBanner} />
                <ArticleRankingWidget posts={rankingPosts} />
                <PinnedLinksWidget links={settings?.pinnedLinks} />
              </aside>
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
}

export async function getStaticProps({ preview = false }) {
  const featuredArticleRange = [0, 10];

  const featuredPosts = await getFeaturedPost(preview, featuredArticleRange);
  const recommendedPosts = await getRecommendedPost(preview, [0, 7]);
  const allPosts = await getAllPosts(false, 0, PAGINATION_LIMITS.HOMEPAGE_FEED);
  const settings = await getSiteSettings(preview);

  return {
    props: { featuredPosts, recommendedPosts, allPosts, settings, preview },
    revalidate: 60 * 60 * 12,
  };
}
