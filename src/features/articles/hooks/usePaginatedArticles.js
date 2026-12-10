/**
 * @fileoverview Shared cancellable pagination hook for article feeds across
 * Homepage, Archive, Category, and filtered grids.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { sortArticlesChronologically } from "@/utils/articleRanking.utils";
import { PAGINATION_LIMITS } from "@shared/constants/app.constants";

/**
 * Manages chronologically sorted paginated articles with abortable `loadMore`.
 *
 * @param {Object} options
 * @param {import("@shared/types/domain.types.js").ArticleSummary[]} [options.initialPosts=[]]
 * @param {boolean} [options.initialIsPaginate=false]
 * @param {number} [options.initialOffset]
 * @param {number} [options.pageSize]
 * @param {string} [options.categorySlug=""]
 */
export function usePaginatedArticles({
  initialPosts = [],
  initialIsPaginate = false,
  initialOffset,
  pageSize = PAGINATION_LIMITS.ARCHIVE_PAGE,
  categorySlug = "",
}) {
  const [articles, setArticles] = useState(() =>
    sortArticlesChronologically(initialPosts || [])
  );
  const [isPaginate, setIsPaginate] = useState(Boolean(initialIsPaginate));
  const [offset, setOffset] = useState(
    initialOffset ?? (initialPosts?.length || 0)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    setArticles(sortArticlesChronologically(initialPosts || []));
    setIsPaginate(Boolean(initialIsPaginate));
    setOffset(initialOffset ?? (initialPosts?.length || 0));
    setError(null);
  }, [initialPosts, initialIsPaginate, initialOffset, categorySlug]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (loading) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);

    const categoryParam = categorySlug
      ? `&category=${encodeURIComponent(categorySlug)}`
      : "";

    try {
      const response = await fetch(
        `/api/articles?offset=${offset}&limit=${pageSize}${categoryParam}`,
        { signal: controller.signal }
      );
      if (!response.ok) {
        throw new Error(`Articles request failed (${response.status})`);
      }
      const payload = await response.json();
      if (controller.signal.aborted) return;

      setArticles((prev) =>
        sortArticlesChronologically([...(prev || []), ...(payload?.data || [])])
      );
      setIsPaginate(Boolean(payload?.isPaginate));
      if (typeof payload?.offset === "number") {
        setOffset(payload.offset);
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Failed to load articles");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [loading, offset, pageSize, categorySlug]);

  return {
    articles,
    isPaginate,
    offset,
    loading,
    error,
    loadMore,
  };
}
