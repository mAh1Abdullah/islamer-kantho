/**
 * @fileoverview Paginated articles API endpoint (/api/articles).
 */
import { getAllPosts } from "@shared/cms/article.repository";
import { PAGINATION_LIMITS } from "@shared/constants/app.constants";

const MIN_OFFSET = 0;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const rawOffset = Number.parseInt(String(req.query?.offset ?? "0"), 10);
  const rawLimit = Number.parseInt(
    String(req.query?.limit ?? PAGINATION_LIMITS.ARCHIVE_PAGE),
    10
  );

  const offset =
    Number.isFinite(rawOffset) && rawOffset >= MIN_OFFSET
      ? rawOffset
      : MIN_OFFSET;
  const limit =
    Number.isFinite(rawLimit) &&
    rawLimit > MIN_OFFSET &&
    rawLimit <= PAGINATION_LIMITS.MAX_API_LIMIT
      ? rawLimit
      : PAGINATION_LIMITS.ARCHIVE_PAGE;

  const rawCategory =
    typeof req.query?.category === "string"
      ? req.query.category.trim().slice(0, 100)
      : "";
  const category = rawCategory || undefined;

  try {
    const response = await getAllPosts(false, offset, limit, category);
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300"
    );
    return res.status(200).json(response);
  } catch (error) {
    console.error("[api/articles] Failed to fetch articles:", error);
    return res.status(500).json({ error: "Failed to fetch articles" });
  }
}
