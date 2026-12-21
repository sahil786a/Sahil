# Sahil Ali portfolio

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000. Check with `npx tsc --noEmit`, `npm run lint` and `npm run build`. Run `npm start` to preview the build.

## Content

- Edit identity, navigation, hero text, skills on the orbit, biography, DigiRank360 details, education and contact destinations in `src/data/portfolio.ts`. Leave unknown fields empty. Use a plain email address and full HTTPS profile URLs. Connect uses email, LinkedIn or GitHub in that order.
- Place your PDF in `public/documents/resume.pdf` and set resume to `/documents/resume.pdf` to show View Resume.
- Replace `public/images/hero/portrait.webp` or change portrait and portraitAlt in the same data file. Aim for a transparent 1440 × 1074 monochrome cutout with the head centered, hair near the top and shoulders reaching the bottom. The .portrait rule in `src/app/globals.css` uses contain and center bottom. Check the silhouette against both sides of the rotating ring.
- Replace `public/images/about/desk.webp` with a landscape photo. Update the alt text in `src/app/page.tsx`.
- Edit `src/data/projects.ts` and `public/images/projects/` together. The five SVGs are original 800 × 500 interface concepts. Update the caption in `src/components/ui/project-card.tsx` when introducing real screenshots. Keep the first four preview slots populated for the orbit.
- Edit `src/data/skills.ts` and the logo mapping in `src/components/ui/technology-icon.tsx`.
- Set SITE_URL to the full production origin in .env.local or the hosting environment before building to enable the canonical URL and sitemap entries.

## Implementation

App Router server content lives in src/app. Client components handle navigation, GSAP ScrollTrigger entrances and the CSS 3D orbit. The orbit was reconstructed from the written brief. Its animation duration prop is in seconds. Test mobile navigation, reduced motion and anchor links after layout changes.

The temporary [portrait](https://cdn.21st.dev/video-assets/user_301d0tM3ttjC11Mt7h14MfjnxiI/b67bebc2-a070-486b-9ef5-9a4a3fbb885c.webp) was supplied for development. Replace it before publishing. The [workspace photograph](https://images.unsplash.com/photo-1497215728101-856f4ea42174) is from Unsplash. Newsreader and Inter are self-hosted through Fontsource. See public/licenses for font licenses.
