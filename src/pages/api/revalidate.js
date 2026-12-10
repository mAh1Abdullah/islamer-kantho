/**
 * @fileoverview Secure Sanity Webhook Revalidation Endpoint (/api/revalidate)
 * Authenticates incoming Sanity publish/update/delete events via HMAC signature
 * (`sanity-webhook-signature`) or Bearer secret (`SANITY_REVALIDATE_SECRET`),
 * then purges both Next.js cache tags (`revalidateTag`) and Pages Router ISR routes (`res.revalidate`).
 */
import crypto from "crypto";
import { revalidateTag } from "next/cache";
import { isSafeRouteSegment } from "@/utils/url.utils";

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_WEBHOOK_BODY_BYTES = 1024 * 1024; // 1 MB

async function readRawBody(req) {
  if (typeof req.body === "string") return req.body;
  if (req.body && typeof req.body === "object") {
    return JSON.stringify(req.body);
  }

  return await new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_WEBHOOK_BODY_BYTES) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

/**
 * Constant-time string comparison to prevent timing attacks.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function safeCompare(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies Sanity webhook HMAC signature (`t=<timestamp>,v1=<signature>`) or Bearer/header token.
 * @param {import("next").NextApiRequest} req
 * @param {string} rawBody
 * @param {string} secret
 * @returns {boolean}
 */
function verifyWebhookRequest(req, rawBody, secret) {
  // 1. Check Authorization: Bearer <secret> or x-sanity-webhook-secret header
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (safeCompare(token, secret)) return true;
  }

  const customSecretHeader = req.headers["x-sanity-webhook-secret"];
  if (
    typeof customSecretHeader === "string" &&
    safeCompare(customSecretHeader.trim(), secret)
  ) {
    return true;
  }

  // 2. Check Sanity HMAC signature header: sanity-webhook-signature: t=1680000000,v1=...
  const signatureHeader = req.headers["sanity-webhook-signature"];
  if (typeof signatureHeader === "string") {
    const parts = Object.fromEntries(
      signatureHeader.split(",").map((part) => {
        const [k, ...v] = part.trim().split("=");
        return [k, v.join("=")];
      })
    );
    const timestamp = parts.t;
    const providedSignature = parts.v1;

    if (timestamp && providedSignature) {
      const payloadToSign = `${timestamp}.${rawBody}`;

      const expectedBase64Url = crypto
        .createHmac("sha256", secret)
        .update(payloadToSign)
        .digest("base64url");
      const expectedHex = crypto
        .createHmac("sha256", secret)
        .update(payloadToSign)
        .digest("hex");

      if (
        safeCompare(providedSignature, expectedBase64Url) ||
        safeCompare(providedSignature, expectedHex)
      ) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Attempts to call Next.js revalidateTag() safely without throwing if invoked outside an incremental cache context.
 * @param {string[]} tags
 * @returns {string[]} List of tags processed
 */
function purgeCacheTags(tags) {
  const purged = [];
  for (const tag of tags) {
    if (!tag || typeof tag !== "string") continue;
    try {
      revalidateTag(tag);
      purged.push(tag);
    } catch {
      purged.push(tag);
    }
  }
  return purged;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({
      revalidated: false,
      message: "Method Not Allowed. Use POST.",
    });
  }

  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) {
    return res.status(503).json({
      revalidated: false,
      message:
        "SANITY_REVALIDATE_SECRET is not configured on the server.",
    });
  }

  let rawBody = "";
  try {
    rawBody = await readRawBody(req);
  } catch {
    return res.status(413).json({
      revalidated: false,
      message: "Webhook payload exceeds maximum allowed size.",
    });
  }

  if (!verifyWebhookRequest(req, rawBody, secret)) {
    return res.status(401).json({
      revalidated: false,
      message: "Invalid webhook signature or authentication token.",
    });
  }

  try {
    const body = rawBody ? JSON.parse(rawBody) : {};

    const docType = typeof body._type === "string" ? body._type : "post";
    const rawSlug =
      typeof body.slug === "string" ? body.slug : body.slug?.current;
    const slug = isSafeRouteSegment(rawSlug) ? rawSlug.trim() : null;
    const encodedSlug = slug ? encodeURIComponent(slug) : null;

    const tagsToPurge = new Set(["sanity"]);
    const pathsToRevalidate = new Set(["/"]);

    if (Array.isArray(body.tags)) {
      for (const customTag of body.tags) {
        if (typeof customTag === "string" && customTag.length < 128) {
          tagsToPurge.add(customTag);
        }
      }
    }

    switch (docType) {
      case "post": {
        tagsToPurge.add("post");
        tagsToPurge.add("featured");
        tagsToPurge.add("recommended");
        if (slug && encodedSlug) {
          tagsToPurge.add(`post:${slug}`);
          pathsToRevalidate.add(`/article/${encodedSlug}`);
        }
        if (Array.isArray(body.categories)) {
          for (const cat of body.categories) {
            const catSlug =
              typeof cat === "string" ? cat : cat?.slug?.current || cat?.slug;
            if (isSafeRouteSegment(catSlug)) {
              tagsToPurge.add(`category:${catSlug.trim()}`);
            }
          }
        }
        break;
      }
      case "category": {
        tagsToPurge.add("category");
        tagsToPurge.add("post");
        if (slug) {
          tagsToPurge.add(`category:${slug}`);
        }
        break;
      }
      case "gallery": {
        tagsToPurge.add("gallery");
        pathsToRevalidate.add("/gallery");
        break;
      }
      case "page": {
        tagsToPurge.add("page");
        if (slug && encodedSlug) {
          tagsToPurge.add(`page:${slug}`);
          pathsToRevalidate.add(`/${encodedSlug}`);
        }
        break;
      }
      case "siteSettings": {
        tagsToPurge.add("siteSettings");
        pathsToRevalidate.add("/gallery");
        break;
      }
      default: {
        tagsToPurge.add(docType);
        break;
      }
    }

    const revalidatedTags = purgeCacheTags(Array.from(tagsToPurge));

    const revalidatedPaths = [];
    for (const routePath of pathsToRevalidate) {
      try {
        await res.revalidate(routePath);
        revalidatedPaths.push(routePath);
      } catch {
        // Ignore path revalidation failure if a dynamic path hasn't been statically generated yet
      }
    }

    return res.status(200).json({
      revalidated: true,
      documentType: docType,
      slug,
      tags: revalidatedTags,
      paths: revalidatedPaths,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Revalidation webhook error:", err);
    return res.status(500).json({
      revalidated: false,
      message: "Failed to process revalidation webhook.",
    });
  }
}
