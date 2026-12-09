# Agency partnership page

Selected design: final approved emerald/purple 3D partnership mockup. Hero inherits the Academy's existing light/dark background (no separate backdrop). The 3D plaques and gold pedestal are CSS, using the Academy SVG and byte-identical original Bytwise full-logo PNG from its repository. All hero text, buttons, offer and translated trust descriptions are real HTML; the 15% offer links to the detailed section. The approved refinement replaces all partnership multiplication glyphs with Handshake icons, removes the navy square around the full Bytwise logo through a scoped SVG alpha filter, and gives agreement, service, offer and CTA cards rounded individual borders without changing the page theme.

- Five locale pages, canonical, hreflang, sitemap, WebPage and BreadcrumbList. Existing consulting placeholder remains noindex.
- Current Bytwise service catalog is the authoritative source; Academy describes broad service areas and links to the catalog.
- TR redirects externally to English links only; Academy page remains Turkish.
- 15% partnership discount is stated per owner's instruction. Contact links include ref=ungarovacademy and UTM tags; other links include UTM tags. Bytwise currently does not persist that referral in its CRM, so users are explicitly asked to mention Academy in the inquiry. The agency verifies eligibility and project pricing manually. No automatic discount or checkout changes are implemented. No claim of specific offer exclusions, deadlines, or legal terms beyond owner's instruction.
- The separate Bytwise repository and its database are unchanged. Before launch, owner confirms partnership wording and offer terms; later referral persistence can be added on the Bytwise side.

QA:
1. npx tsc --noEmit --pretty false
2. npm run lint
3. npm run build
4. Start the production build and run node scripts/seo-check.mjs http://127.0.0.1:3000
5. Review /uz/agency, /ky/agency, /ru/agency, /en/agency, /tr/agency in desktop/mobile and light/dark mode, keyboard navigation, contact links and 15% wording. Verify Bytwise live contact form without submitting actual test inquiries.
6. Only merge after visual acceptance and QA.
