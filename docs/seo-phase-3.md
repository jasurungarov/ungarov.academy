# SEO phase 3 — verification

This branch changes public-facing SEO, not Clerk configuration or the payment flow.

## Commands (Node 20+)

1. `npx tsc --noEmit --pretty false`
2. `npm run lint`
3. `npm run build`
4. Start the production build with `npm run start` (use the existing local DNS workaround if MongoDB SRV resolution fails).
5. In a second terminal: `node scripts/seo-check.mjs http://localhost:3000`
6. After an explicitly approved merge and successful production deployment: `node scripts/seo-check.mjs https://ungarovacademy.uz`

The checker validates generated sitemap URLs, HTTP status, canonical, title, language, hreflang, noindex, JSON-LD parsing and expected schema types. It uses an ordinary HTTP request with Googlebot user-agent, not verified Googlebot or rendered browser. It does not prove indexing or Rich Results eligibility.

## Live checks after deployment

- Use Search Console URL Inspection live test for /uz, /ky, /en, /ru, /tr, /en/courses, /ru/courses and the current canonical instructor page. Verify Google-selected canonical separately from declared canonical.
- Inspect the historical instructor URL (not the current sitemap instructor): if retired, 404 is appropriate; if a real replacement exists, only then add a specific redirect.
- Validate only corrected 5xx and 401 issues; do not force redirect variants, favicon or correct alternate-canonical URLs into the index.
- Check Course list, BreadcrumbList and ProfilePage/Article with Google's Rich Results Test. Validate Schema.org separately. Results are not guaranteed.
- Compare mobile PageSpeed Insights before/after; record lab LCP/CLS/TBT and field LCP/CLS/INP if enough data is available. Code optimizations alone cannot establish CWV.
- Export Search Console Performance (28 days / 3 months, Queries and Pages). Track branded queries, regional/language query groups, clicks, impressions, CTR and position. No keyword-volume or ranking claims without data.
- Keep noindex for sign-in, private areas, unfinished services and filtered search pages. Do not change robots.txt to block Google from seeing noindex.
- Blog and instructor profile content currently has no per-record translation model. Keep existing canonical policy; do not generate fake translations or hreflang for untranslated detail content. If content language metadata is added later, migrate with real translations and explicit redirects as needed.
- Add new articles based on actual learner questions (HTML/CSS/JavaScript foundations, choosing an online course, learning in Uzbek/Kyrgyz). Do not publish mass-generated thin or duplicative pages.

No dependency versions, database migrations, credentials or production settings changed.
