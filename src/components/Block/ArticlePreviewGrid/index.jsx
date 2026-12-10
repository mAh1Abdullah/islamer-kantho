import { useState, useEffect, useCallback, useRef, memo } from "react";
import PropTypes from "prop-types";
import clsx from "clsx";
import ArchivePostCard from "@/components/card/ArchivePostCard";
import { sortArticlesChronologically } from "@/utils/articleRanking.utils";
import { PAGINATION_LIMITS } from "@shared/constants/app.constants";
import {
  ArticleFilterTabs,
  ArticleGridSkeleton,
} from "@features/articles/components/ArticleGridParts";

const ArticlePreviewGrid = ({
  className,
  title,
  subtitle,
  posts = [],
  isPaginate = false,
  initialOffset = PAGINATION_LIMITS.HOMEPAGE_FEED,
  pageSize = PAGINATION_LIMITS.HOMEPAGE_FEED,
  activeCategorySlug = "",
  showCategoryFilter = false,
  loading: externalLoading = false,
  onLoadMore: externalOnLoadMore,
  emptyMessage = "এই বিভাগে কোনো প্রবন্ধ পাওয়া যায়নি।",
  gridColsClass = "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  variant = "grid",
}) => {
  const [selectedCategory, setSelectedCategory] = useState(
    activeCategorySlug || "all"
  );
  const [articles, setArticles] = useState(() =>
    sortArticlesChronologically(posts || [])
  );
  const [canPaginate, setCanPaginate] = useState(Boolean(isPaginate));
  const [offset, setOffset] = useState(initialOffset || (posts?.length ?? 0));
  const [internalLoading, setInternalLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const filterAbortRef = useRef(null);
  const loadMoreAbortRef = useRef(null);
  const isLoadingMore = externalLoading || internalLoading;

  useEffect(() => {
    return () => {
      filterAbortRef.current?.abort();
      loadMoreAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    setArticles(sortArticlesChronologically(posts || []));
    setCanPaginate(Boolean(isPaginate));
    setOffset(initialOffset || (posts?.length ?? 0));
  }, [posts, isPaginate, initialOffset]);

  useEffect(() => {
    if (activeCategorySlug) {
      setSelectedCategory(activeCategorySlug);
    }
  }, [activeCategorySlug]);

  const handleCategoryChange = useCallback(
    (categorySlug) => {
      if (categorySlug === selectedCategory) return;
      setSelectedCategory(categorySlug);
      filterAbortRef.current?.abort();

      if (categorySlug === "all") {
        setFilterLoading(false);
        setArticles(sortArticlesChronologically(posts || []));
        setCanPaginate(Boolean(isPaginate));
        setOffset(initialOffset || (posts?.length ?? 0));
        return;
      }

      const controller = new AbortController();
      filterAbortRef.current = controller;
      setFilterLoading(true);
      fetch(
        `/api/articles?offset=0&limit=${pageSize}&category=${encodeURIComponent(
          categorySlug
        )}`,
        { signal: controller.signal }
      )
        .then((res) => {
          if (!res.ok) throw new Error("Category filter request failed");
          return res.json();
        })
        .then((result) => {
          if (controller.signal.aborted) return;
          setArticles(sortArticlesChronologically(result?.data || []));
          setCanPaginate(Boolean(result?.isPaginate));
          setOffset(result?.offset || (result?.data?.length ?? 0));
          setFilterLoading(false);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          if (process.env.NODE_ENV !== "production") {
            console.warn("[articles] Category API failed, filtering client-side:", err);
          }
          const clientFiltered = (posts || []).filter(
            (p) =>
              p?.category?.slug === categorySlug ||
              p?.categories?.some((c) => c?.slug === categorySlug)
          );
          setArticles(sortArticlesChronologically(clientFiltered));
          setCanPaginate(false);
          setFilterLoading(false);
        });
    },
    [selectedCategory, posts, isPaginate, initialOffset, pageSize]
  );

  const handleLoadMore = useCallback(() => {
    if (isLoadingMore) return;

    if (externalOnLoadMore && selectedCategory === "all") {
      externalOnLoadMore();
      return;
    }

    loadMoreAbortRef.current?.abort();
    const controller = new AbortController();
    loadMoreAbortRef.current = controller;
    setInternalLoading(true);

    const categoryQuery =
      selectedCategory && selectedCategory !== "all"
        ? `&category=${encodeURIComponent(selectedCategory)}`
        : activeCategorySlug
          ? `&category=${encodeURIComponent(activeCategorySlug)}`
          : "";

    fetch(`/api/articles?offset=${offset}&limit=${pageSize}${categoryQuery}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load more articles");
        return res.json();
      })
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result?.data) {
          setArticles((prev) =>
            sortArticlesChronologically([...prev, ...result.data])
          );
          setCanPaginate(Boolean(result.isPaginate));
          setOffset(result.offset);
        }
        setInternalLoading(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        if (process.env.NODE_ENV !== "production") {
          console.warn("[articles] Load more failed:", err);
        }
        setInternalLoading(false);
      });
  }, [
    isLoadingMore,
    externalOnLoadMore,
    selectedCategory,
    activeCategorySlug,
    offset,
    pageSize,
  ]);

  return (
    <div className={clsx("w-full", className)}>
      {(title || showCategoryFilter) && (
        <div className="mb-8 space-y-4">
          {title && (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h2 className="m-0 text-xl md:text-2xl font-bold text-primary tracking-tight">
                  {title}
                </h2>
                {subtitle && (
                  <p className="m-0 mt-1 text-xs md:text-sm text-slate-500">
                    {subtitle}
                  </p>
                )}
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                মোট {articles?.length || 0} টি প্রবন্ধ প্রদর্শিত
              </span>
            </div>
          )}

          {showCategoryFilter && (
            <ArticleFilterTabs
              selectedCategory={selectedCategory}
              onSelectCategory={handleCategoryChange}
            />
          )}
        </div>
      )}

      {filterLoading ? (
        <ArticleGridSkeleton variant={variant} gridColsClass={gridColsClass} />
      ) : articles && articles.length > 0 ? (
        variant === "feed" ? (
          <div className="w-full flex flex-col gap-5">
            {articles.map((article, idx) => (
              <ArchivePostCard
                key={article.slug || article._id || idx}
                article={article}
                variant="feed"
                priority={idx < 3}
              />
            ))}
          </div>
        ) : (
          <div className={clsx("w-full grid gap-6 md:gap-7", gridColsClass)}>
            {articles.map((article, idx) => (
              <ArchivePostCard
                key={article.slug || article._id || idx}
                article={article}
                variant="card"
                priority={idx < 3}
              />
            ))}
          </div>
        )
      ) : (
        <div className="w-full py-14 px-6 text-center bg-white rounded-xl border border-slate-200 max-w-xl mx-auto my-4">
          <p className="text-slate-600 text-sm font-medium mb-4">
            {emptyMessage}
          </p>
          {showCategoryFilter && selectedCategory !== "all" && (
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              className="px-4 py-2 rounded-lg bg-primary text-secondary text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
            >
              সকল প্রবন্ধ দেখুন
            </button>
          )}
        </div>
      )}

      {canPaginate && !filterLoading && (
        <div className="w-full pt-10 flex justify-center items-center">
          <button
            type="button"
            className="h-11 px-8 py-2.5 bg-primary hover:bg-primary/90 text-secondary font-bold text-sm rounded-lg transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shadow-xs"
            disabled={isLoadingMore}
            onClick={handleLoadMore}
          >
            {isLoadingMore ? "লোড হচ্ছে..." : "আরও প্রবন্ধ দেখুন"}
          </button>
        </div>
      )}
    </div>
  );
};

ArticlePreviewGrid.propTypes = {
  className: PropTypes.string,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  posts: PropTypes.array,
  isPaginate: PropTypes.bool,
  initialOffset: PropTypes.number,
  pageSize: PropTypes.number,
  activeCategorySlug: PropTypes.string,
  showCategoryFilter: PropTypes.bool,
  loading: PropTypes.bool,
  onLoadMore: PropTypes.func,
  emptyMessage: PropTypes.string,
  gridColsClass: PropTypes.string,
  variant: PropTypes.oneOf(["grid", "feed"]),
};

export default memo(ArticlePreviewGrid);
