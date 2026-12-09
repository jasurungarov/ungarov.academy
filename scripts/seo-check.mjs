// No extra dependencies. Run with Node.js 20+ against a running build.
// Usage: node scripts/seo-check.mjs http://localhost:3000
const base = new URL(process.argv[2] || "http://localhost:3000");
const site = "https://ungarovacademy.uz";
const ogPath = "/og-image-v2.png";
const ogUrl = site + ogPath;
const langs = ["en", "uz", "ru", "tr", "ky"];
const routes = ["", "/courses", "/blogs", "/contacts", "/instructors", "/agency", "/reserved", "/privacy-policy"];
const staticPaths = new Set(langs.flatMap(l => routes.map(r => "/" + l + r)));
const errors = [];
const warnings = [];
const assert = (ok, label) => { if (!ok) errors.push(label); };
const decode = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
function attr(tag, name) {
  const match = tag.match(new RegExp("\\b" + name + "\\s*=\\s*([\"'])(.*?)\\1", "i"));
  return match ? decode(match[2]) : "";
}
async function request(path) {
  const url = new URL(path, base);
  const res = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(60000),
    headers: { "User-Agent": "Googlebot" },
  });
  return { status: res.status, location: res.headers.get("location"), robots: res.headers.get("x-robots-tag") || "", body: await res.text() };
}
async function run() {
  const image = await fetch(new URL(ogPath, base), { signal: AbortSignal.timeout(60000) });
  assert(image.status === 200, "Default OG image HTTP " + image.status);
  assert((image.headers.get("content-type") || "").startsWith("image/png"), "Default OG image must be PNG");
  const bytes = Buffer.from(await image.arrayBuffer());
  const png = bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  assert(png && bytes.readUInt32BE(16) === 1200 && bytes.readUInt32BE(20) === 630, "Default OG image must be 1200 × 630");
  for (const path of ["/og-image.png", "/readme-banner.png"]) {
    const old = await request(path);
    assert([301,308].includes(old.status) && !!old.location && new URL(old.location, base).pathname === ogPath, path + " must redirect to the new image");
  }

  const sitemap = await request("/sitemap.xml");
  assert(sitemap.status === 200, "sitemap status " + sitemap.status);
  const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1]));
  assert(urls.length >= staticPaths.size, "Missing static sitemap URLs");
  assert(new Set(urls).size === urls.length, "Duplicate sitemap URLs");
  const valid = [];
  for (const url of urls) {
    try {
      const parsed = new URL(url);
      assert(parsed.origin === site, "Unexpected canonical host: " + url);
      if (parsed.origin === site) valid.push({ url, path: parsed.pathname + parsed.search });
    } catch { errors.push("Invalid sitemap URL: " + url); }
  }
  for (const path of staticPaths) assert(valid.some(v => v.path === path), "Missing sitemap path " + path);
  const titles = new Map();
  for (let i = 0; i < valid.length; i += 3) {
    await Promise.all(valid.slice(i, i + 3).map(async ({ url, path }) => {
      try {
        const { status, body, robots } = await request(path);
        assert(status === 200, path + " HTTP " + status);
        const links = [...body.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]);
        const canonicals = links.filter(t => attr(t, "rel") === "canonical");
        assert(canonicals.length === 1 && attr(canonicals[0] || "", "href") === url, path + " canonical mismatch");
        const meta = [...body.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
        const robotMeta = meta.filter(t => ["robots", "googlebot"].includes(attr(t, "name").toLowerCase())).map(t => attr(t, "content")).join(" ");
        assert(!/\bnoindex\b/i.test(robotMeta + " " + robots), path + " unexpectedly noindex");
        const title = decode(body.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
        const description = attr(meta.find(t => attr(t, "name") === "description") || "", "content").trim();
        assert(!!title, path + " missing title");
        if (!description) warnings.push(path + " missing description: inspect content in database");
        titles.set(path, title);
        const locale = path.split("/")[1];
        assert(attr(body.match(/<html\b[^>]*>/i)?.[0] || "", "lang") === locale, path + " HTML lang mismatch");
        if (staticPaths.has(path)) {
          assert(meta.some(t => attr(t, "property") === "og:image" && attr(t, "content") === ogUrl), path + " incorrect default OG image");
          assert(meta.some(t => attr(t, "name") === "twitter:image" && attr(t, "content") === ogUrl), path + " incorrect Twitter image");
          const alternates = links.filter(t => attr(t, "rel") === "alternate" && attr(t, "hreflang"));
          const suffix = path.slice(3);
          const expected = new Map([...langs.map(l => [l, site + "/" + l + suffix]), ["x-default", site + "/en" + suffix]]);
          assert(alternates.length === expected.size, path + " incorrect hreflang count");
          for (const [lang, href] of expected) assert(alternates.some(t => attr(t,"hreflang") === lang && attr(t,"href") === href), path + " missing alternate " + lang);
        }
        const schemas = [...body.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
        const types = [];
        for (const m of schemas) {
          try {
            const data = JSON.parse(m[1]);
            types.push(data["@type"]);
          } catch { errors.push(path + " invalid JSON-LD"); }
        }
        if (/^\/[^/]+\/course\/[^/]+$/.test(path)) {
          assert(types.includes("Course"), path + " missing Course schema");
          assert(types.includes("BreadcrumbList"), path + " missing BreadcrumbList");
        }
        if (/^\/uz\/blogs\/[^/]+$/.test(path)) {
          assert(types.includes("BlogPosting"), path + " missing BlogPosting");
          assert(types.includes("BreadcrumbList"), path + " missing BreadcrumbList");
        }
        if (/^\/uz\/instructors\/[^/]+$/.test(path)) {
          assert(types.includes("ProfilePage"), path + " missing ProfilePage");
          assert(types.includes("BreadcrumbList"), path + " missing BreadcrumbList");
        }
        if (/^\/(?:en|uz|ru|tr|ky)$/.test(path)) {
          assert(types.includes("WebSite") && types.includes("EducationalOrganization"), path + " missing brand schema");
        }
        if (/^\/(?:en|uz|ru|tr|ky)\/agency$/.test(path)) {
          assert(types.includes("WebPage") && types.includes("BreadcrumbList"), path + " missing partnership schema");
          const anchors = [...body.matchAll(/<a\b[^>]*>/gi)].map(m => attr(m[0], "href"));
          const target = locale === "tr" ? "en" : locale;
          assert(anchors.some(href => href.startsWith("https://bytwise.asia/" + target + "/contact?") && new URL(href).searchParams.get("ref") === "ungarovacademy"), path + " missing partner contact referral");
          assert(/15%|%15/.test(body), path + " missing discount");
        }
        console.log(status + " " + path + " | checked");
      } catch (e) { errors.push(path + " request failed: " + e.message); }
    }));
  }
  for (const lang of langs) assert(titles.get("/" + lang) !== titles.get("/" + lang + "/courses"), lang + " home and catalog titles identical");
  for (const path of ["/uz/sign-in", "/uz/consulting", "/uz/courses?q=seo-test"]) {
    const res = await request(path);
    assert(res.status === 200, path + " HTTP " + res.status);
    const tags = [...res.body.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
    assert(tags.some(t => attr(t,"name") === "robots" && /\bnoindex\b/i.test(attr(t,"content"))), path + " missing noindex");
  }
  for (const path of ["/uz/seo-check-nonexistent", "/uz/course/invalid-id"]) {
    const res = await request(path);
    assert(res.status === 404, path + " expected 404, got " + res.status);
  }
  for (const path of ["/uz/admin", "/uz/profile", "/uz/instructor"]) {
    const res = await request(path);
    assert([302,303,307,308].includes(res.status) && !!res.location?.includes("/uz/sign-in"), path + " expected sign-in redirect");
  }
  console.log("\nSitemap:", urls.length, "| Unique:", new Set(urls).size, "| Errors:", errors.length, "| Warnings:", warnings.length);
  warnings.forEach(w => console.warn("WARN " + w));
  errors.forEach(e => console.error("FAIL " + e));
  process.exitCode = errors.length ? 1 : 0;
}
run().catch(e => { console.error(e); process.exitCode = 1; });
