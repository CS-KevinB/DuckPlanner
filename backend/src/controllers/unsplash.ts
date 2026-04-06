/**
 * unsplash.ts - Unsplash image fetching
 */
import { Request, Response } from "express";

const DEFAULT_QUERY = "travel planning map journey";

// getHeroImage - fetch a random Unsplash image
export async function getHeroImage(req: Request, res: Response) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) {
    console.error("getHeroImage: UNSPLASH_ACCESS_KEY is not configured");
    res.status(500).json({ error: "Unsplash key is not configured" });
    return;
  }

  const query =
    typeof req.query.query === "string" && req.query.query.trim()
      ? req.query.query.trim()
      : DEFAULT_QUERY;

  try {
    const search = new URLSearchParams({
      query,
      orientation: "landscape",
      content_filter: "high",
    });
    const response = await fetch(
      `https://api.unsplash.com/photos/random?${search.toString()}`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
          "Accept-Version": "v1",
        },
      },
    );

    if (!response.ok) {
      const body = await response.text();
      console.error("getHeroImage: Unsplash API error", response.status, body);
      res.status(502).json({ error: "Failed to fetch Unsplash image" });
      return;
    }

    const payload: any = await response.json();
    const imageUrl =
      payload?.urls?.regular || payload?.urls?.full || payload?.urls?.small;

    if (!imageUrl) {
      res.status(502).json({ error: "Unsplash response missing image URL" });
      return;
    }

    res.json({
      imageUrl,
      alt: payload?.alt_description || "Travel planning background",
      photographer: payload?.user?.name || null,
    });
  } catch (error) {
    console.error("getHeroImage error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
