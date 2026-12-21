import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./globals.css";
import { portfolio as p } from "@/data/portfolio";
const title = p.name + " — " + p.role;
const description =
  "Explore " +
  p.name +
  "'s portfolio, featuring full stack web development, MERN applications, backend engineering, and AI integrations.";
const url = process.env.SITE_URL;
export const metadata = {
  title,
  description,
  openGraph: { title, description, ...(url ? { url } : {}) },
  ...(url
    ? { metadataBase: new URL(url), alternates: { canonical: url } }
    : {}),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
