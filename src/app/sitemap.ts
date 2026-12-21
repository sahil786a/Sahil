export default function sitemap() {
  return process.env.SITE_URL ? [{ url: process.env.SITE_URL }] : [];
}
