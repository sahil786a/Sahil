export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: process.env.SITE_URL
      ? new URL("/sitemap.xml", process.env.SITE_URL).href
      : undefined,
  };
}
