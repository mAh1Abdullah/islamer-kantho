/**
 * @fileoverview Full-text search API endpoint (/api/search).
 */
import { searchPosts } from "@shared/cms/article.repository";
import { SEARCH_CONSTRAINTS } from "@shared/constants/app.constants";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  try {
    const rawQuery = typeof req.query?.q === "string" ? req.query.q : "";
    const normalizedQuery = rawQuery
      .replace(/\*/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, SEARCH_CONSTRAINTS.MAX_QUERY_LENGTH);

    if (!normalizedQuery) {
      return res.status(400).json({ data: [] });
    }

    const results = await searchPosts(normalizedQuery);
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300"
    );
    return res.status(200).json({ data: results });
  } catch (error) {
    console.error("[api/search] Search API Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
