import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * AI crawler access is deliberate: GPTBot, OAI-SearchBot, ClaudeBot,
 * Claude-Web, PerplexityBot, Google-Extended, and Bingbot are explicitly
 * ALLOWED so the site is eligible for AI Overviews and answer-engine
 * citation. Do not add blanket blocks for these agents.
 */
export default function robots(): MetadataRoute.Robots {
  const aiCrawlers = [
    "GPTBot",
    "OAI-SearchBot",
    "ClaudeBot",
    "Claude-Web",
    "PerplexityBot",
    "Google-Extended",
    "Bingbot",
  ];
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: "/" })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
