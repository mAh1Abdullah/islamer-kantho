import { useState, useEffect, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import SEO, { SITE_CONFIG } from "../../components/SEO";
import { useRouter } from "next/router";
import PropTypes from "prop-types";
import ArticleCover from "../../components/Article/ArticleCover";
import ArticleHeader from "../../components/Article/ArticleHeader";
import SingleArticleContent from "../../components/Article/SingleArticleContent";
import ReadingProgressBar from "../../components/Article/ReadingProgressBar";
import ArticleTableOfContents from "../../components/Article/ArticleTableOfContents";
import TableOfContents from "../../components/Article/TableOfContents";
import AudioReader from "../../components/Article/AudioReader";
import Layout from "../../components/Layout";
import {
  getAllPostsWithSlug,
  getPostAndMorePosts,
} from "@shared/cms/article.repository";
import { getSiteSettings } from "@shared/cms/site.repository";
import { imageBuilder } from "@/lib/sanity";
import SocialShare from "../../components/Article/SocialShare";
import {
  buildArticleReadingData,
  calculateArticleReadingTimeMinutes,
  extractToc,
} from "../../utils/articleContent.utils";
import { getArticlePublishDateString } from "../../utils/articleRanking.utils";
import { sanitizeHref } from "../../utils/url.utils";
import { readStorageItem, writeStorageItem } from "@shared/browser/storage.utils";
import { STORAGE_KEYS } from "@shared/constants/app.constants";
import { buildArticleJsonLd } from "@features/articles/utils/articleSeo.utils";

const ArticleReadingToolbar = dynamic(
  () => import("../../components/Article/ArticleReadingToolbar")
);
const BlockPostCarSlider = dynamic(
  () => import("@/components/Block/BlockPostCarSlider")
);

export default function Post({ className, post, morePosts, settings, preview, ...rest }) {
  const router = useRouter();
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [fontScale, setFontScale] = useState("base");
  const [activeBlockKey, setActiveBlockKey] = useState(null);
  const [requestedPlayRequest, setRequestedPlayRequest] = useState(null);

  useEffect(() => {
    const savedScale = readStorageItem(STORAGE_KEYS.READER_FONT_SCALE, null);
    if (savedScale && ["sm", "base", "lg", "xl"].includes(savedScale)) {
      setFontScale(savedScale);
    }
  }, []);

  const handleToggleReadingMode = useCallback(() => {
    setIsReadingMode((prev) => {
      const nextMode = !prev;
      if (!nextMode) {
        setActiveBlockKey(null);
        setRequestedPlayRequest(null);
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      }
      return nextMode;
    });
  }, []);

  const handleChangeFontScale = useCallback((nextScale) => {
    setFontScale(nextScale);
    writeStorageItem(STORAGE_KEYS.READER_FONT_SCALE, nextScale);
  }, []);

  const { ttsSegments, tocItems, verseItems, audioChunks } = useMemo(
    () => buildArticleReadingData(post),
    [post]
  );

  const headingToc = useMemo(
    () => extractToc(post?.body || []),
    [post?.body]
  );

  const handleJumpToBlock = useCallback((blockKey, anchorId) => {
    setActiveBlockKey(blockKey);
    if (typeof document !== "undefined") {
      const target = document.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, []);

  const handlePlayFromBlock = useCallback((blockKey) => {
    setRequestedPlayRequest({ blockKey, timestamp: Date.now() });
    const matched = tocItems.find((item) => item.blockKey === blockKey) ||
      verseItems.find((item) => item.blockKey === blockKey);
    const targetId = matched?.anchorId || `article-block-${blockKey}`;
    if (typeof document !== "undefined") {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [tocItems, verseItems]);

  const articleUrl = post?.slug ? `${SITE_CONFIG.domain}/article/${post.slug}` : SITE_CONFIG.domain;
  const imageUrl = post?.coverImage
    ? imageBuilder(post.coverImage).url()
    : SITE_CONFIG.defaultOgImage;
  const publishedDateIso = getArticlePublishDateString(post) || undefined;
  const modifiedDateIso = post?.date?.updatedAt || publishedDateIso;

  const articleJsonLd = useMemo(
    () =>
      buildArticleJsonLd({
        post,
        articleUrl,
        imageUrl,
        publishedDateIso,
        modifiedDateIso,
      }),
    [post, articleUrl, imageUrl, publishedDateIso, modifiedDateIso]
  );

  const readingTime = useMemo(
    () => calculateArticleReadingTimeMinutes(post),
    [post]
  );

  const seoKeywords = Array.isArray(post?.seo?.keywords)
    ? post.seo.keywords.join(", ")
    : typeof post?.seo?.keywords === "string"
      ? post.seo.keywords
      : undefined;

  const primaryCategory = Array.isArray(post?.categories)
    ? post.categories[0] || post?.category || null
    : post?.categories || post?.category || null;

  const referencesList =
    post?.references?.length > 0
      ? post.references
      : post?.referenceLinks?.length > 0
      ? post.referenceLinks
      : [];

  return (
    <Layout preview={preview} settings={settings}>
      {router.isFallback ? (
        <p className="p-10 text-center">Loading…</p>
      ) : !post ? (
        <p className="p-10 text-center">প্রবন্ধটি পাওয়া যায়নি।</p>
      ) : (
        <>
          <SEO
            title={post.seo?.metaTitle || post.title}
            description={post.seo?.metaDescription || post.excerpt}
            keywords={seoKeywords}
            canonicalUrl={`/article/${post.slug}`}
            ogType="article"
            ogImage={post.seo?.ogImageUrl || imageUrl}
            publishedTime={publishedDateIso}
            modifiedTime={modifiedDateIso}
            authorName={post?.author?.name}
            categoryName={primaryCategory?.title}
            noIndex={post.seo?.noIndex}
            jsonLd={articleJsonLd}
          />

          {/* Top Fixed Scroll-Based Progress Bar & Floating Scroll-to-Top Indicator */}
          <ReadingProgressBar
            targetId="article-reading-container"
            showFloatingButton={isReadingMode}
          />

          <article
            className={`${className || ""} transition-colors duration-300 ${
              isReadingMode ? "bg-[#FAF8F5]" : ""
            }`}
            {...rest}
          >
            <div id="article-reading-container">
              <section
                className={`ik_article_header transition-all duration-300 ${
                  isReadingMode ? "py-8 md:py-12" : "py-5 md:py-14"
                }`}
              >
                <div className="container">
                  {isReadingMode ? (
                    <div className="max-w-[680px] mx-auto">
                      <ArticleHeader
                        title={post.title}
                        excerpt={post.excerpt}
                        author={post.author}
                        category={primaryCategory}
                        date={post.date}
                        slug={post.slug}
                        readingTime={readingTime}
                        isReadingMode={isReadingMode}
                        onToggleReadingMode={handleToggleReadingMode}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                      <div className="md:col-span-5">
                        <ArticleHeader
                          title={post.title}
                          excerpt={post.excerpt}
                          author={post.author}
                          category={primaryCategory}
                          date={post.date}
                          slug={post.slug}
                          readingTime={readingTime}
                          isReadingMode={isReadingMode}
                          onToggleReadingMode={handleToggleReadingMode}
                        />
                      </div>

                      <div className="md:col-span-7">
                        <ArticleCover src={post.coverImage} title={post.title} />
                      </div>
                    </div>
                  )}
                </div>
              </section>

              <hr className="border-gray-200" />

              <section className="ik_sarticle_content py-5 md:py-10">
                <div
                  className={`container mx-auto transition-all duration-300 ${
                    isReadingMode ? "max-w-[680px]" : "max-w-4xl"
                  }`}
                >
                  {/* Audio Reader & Table of Contents */}
                  {isReadingMode ? (
                    <>
                      <ArticleReadingToolbar
                        post={post}
                        ttsSegments={ttsSegments}
                        fontScale={fontScale}
                        onChangeFontScale={handleChangeFontScale}
                        activeBlockKey={activeBlockKey}
                        onActiveBlockChange={setActiveBlockKey}
                        requestedPlayRequest={requestedPlayRequest}
                      />

                      <ArticleTableOfContents
                        tocItems={tocItems}
                        verseItems={verseItems}
                        activeBlockKey={activeBlockKey}
                        onJumpToBlock={handleJumpToBlock}
                        onPlayFromBlock={handlePlayFromBlock}
                      />
                    </>
                  ) : (
                    <>
                      <AudioReader chunks={audioChunks} className="mb-6" />
                      <TableOfContents entries={headingToc} />
                    </>
                  )}

                  <SingleArticleContent
                    content={post.body}
                    fontScale={fontScale}
                    activeBlockKey={activeBlockKey}
                    isReadingMode={isReadingMode}
                  />

                  {referencesList.length > 0 && (
                    <div
                      className={`${
                        isReadingMode ? "max-w-[580px]" : "max-w-[610px]"
                      } mx-auto mt-6 p-4 rounded-xl bg-[#FAF8F5] border border-[#E2D9C8]`}
                    >
                      <h3 className="text-[15px] font-bold text-[#044f4f] mb-2.5">
                        * তথ্যসূত্র ও প্রামাণ্য গ্রন্থাবলি:
                      </h3>
                      <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700 break-words">
                        {referencesList.map((link, idx) => {
                          const safeRefUrl = link?.url
                            ? sanitizeHref(link.url, { fallback: "" })
                            : "";
                          return (
                            <li key={idx} className="leading-relaxed">
                              {safeRefUrl ? (
                                <a
                                  href={safeRefUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#044f4f] font-medium hover:underline break-words"
                                >
                                  {link.title || link.url}
                                </a>
                              ) : (
                                <span>{link?.title || link?.url || link}</span>
                              )}
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Share Buttons Section (Outside #article-reading-container so reading progress finishes right above it) */}
            <section className="pb-8 md:pb-12 print:hidden">
              <div
                className={`container mx-auto ${
                  isReadingMode ? "max-w-[680px]" : "max-w-4xl"
                }`}
              >
                <div className="pt-8 border-t border-gray-200 flex flex-col items-center justify-center">
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
                    শেয়ার করুন
                  </h4>
                  <SocialShare title={post.title} slug={post.slug} />
                </div>
              </div>
            </section>

            {!isReadingMode && Array.isArray(morePosts) && morePosts.length > 0 && (
              <div className="print:hidden">
                <BlockPostCarSlider title="আরও পড়ুন" posts={morePosts} />
              </div>
            )}
          </article>
        </>
      )}
    </Layout>
  );
}

export async function getStaticProps({ params, preview = false }) {
  const data = await getPostAndMorePosts(params.slug, preview);

  if (!data?.post) {
    return { notFound: true };
  }

  const settings = await getSiteSettings(preview);

  return {
    props: {
      preview,
      post: data?.post || null,
      morePosts: data?.morePosts || null,
      settings: settings || null,
    },
    revalidate: 3600,
  };
}

export async function getStaticPaths() {
  const allPosts = await getAllPostsWithSlug();
  return {
    paths:
      allPosts?.map((post) => ({
        params: {
          slug: post.slug,
        },
      })) || [],
    fallback: true,
  };
}

Post.propTypes = {
  className: PropTypes.string,
  post: PropTypes.object,
  morePosts: PropTypes.array,
  preview: PropTypes.bool,
};
