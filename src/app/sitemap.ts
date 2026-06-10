import type { MetadataRoute } from "next";

function baseUrl() {
  return process.env.AUTH_URL || "http://localhost:3000";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: baseUrl(),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
