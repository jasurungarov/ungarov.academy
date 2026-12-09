import { translation } from "@/i18n/server";
import { fallbackLng, languages } from "@/i18n/settings";
import type { Metadata } from "next";

import { SITE_URL, localizedUrl, languageAlternates, parsePage, queryText } from "./seo-paths";
export { SITE_URL, getCourseSeoLocale } from "./seo-paths";
export const SITE_NAME = "Ungarov Academy";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image-v2.png`;

const OG_LOCALES: Record<string, string> = {
  uz: "uz_UZ",
  ky: "ky_KG",
  en: "en_US",
  ru: "ru_RU",
  tr: "tr_TR",
};

export async function createSeoMetadata(
  locale: string,
  titleKey: string,
  descriptionKey: string,
  path?: string,
  index = true,
): Promise<Metadata> {
  const lng = languages.includes(locale) ? locale : fallbackLng;

  const { t } = await translation(lng);

  const page = path ? Number(new URL(path || "/", SITE_URL).searchParams.get("page") || 1) : 1;
  const pageSuffix = page > 1 ? ` — ${t("seoPageLabel")} ${page}` : "";
  const title = `${t(titleKey)}${pageSuffix} | ${SITE_NAME}`;
  const description = t(descriptionKey);

  const url = path !== undefined ? localizedUrl(lng, path) : undefined;

  return {
    title,
    description,
    ...(url && { robots: index ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } } : { index: false, follow: true } }),

    ...(url && {
      alternates: {
        canonical: url,
        ...(index && path !== undefined && { languages: languageAlternates(path) }),
      },
    }),

    openGraph: {
      title,
      description,
      type: "website",
      siteName: SITE_NAME,
      locale: OG_LOCALES[lng],

      ...(url && { url }),

      alternateLocale: languages
        .filter((language) => language !== lng)
        .map((language) => OG_LOCALES[language]),

      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: SITE_NAME,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export function getListingPath(
  path: string,
  searchParams: Record<string, string | undefined>,
  keys: string[],
): string {
  const query = new URLSearchParams();

  for (const key of keys) {
    const value = key === "page" ? (parsePage(searchParams[key]) || 1).toString() : queryText(searchParams[key]);

    if (value && !(key === "page" && value === "1")) {
      query.set(key, value);
    }
  }

  const search = query.toString();

  return search ? `${path}?${search}` : path;
}

interface DynamicSeoProps {
  locale: string;
  title: string;
  description?: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
  keywords?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

export function createDynamicSeoMetadata({
  locale,
  title,
  description,
  path,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
}: DynamicSeoProps): Metadata {
  const lng = languages.includes(locale) ? locale : fallbackLng;

  const fullTitle = `${title} | ${SITE_NAME}`;
  const url = localizedUrl(lng, path);

  const cleanDescription = cleanSeoText(description);
  const imageUrl = seoImageUrl(image);

  return {
    title: fullTitle,
    description: cleanDescription || "",

    alternates: {
      canonical: url,
    },

    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },

    openGraph: {
      title: fullTitle,
      description: cleanDescription || "",
      url,
      type,
      ...(type === "article" && { publishedTime, modifiedTime }),
      siteName: SITE_NAME,
      locale: OG_LOCALES[lng],
      images: [
        {
          url: imageUrl,
          alt: imageUrl === DEFAULT_OG_IMAGE ? SITE_NAME : title,
          ...(imageUrl === DEFAULT_OG_IMAGE ? { width: 1200, height: 630 } : {}),
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: cleanDescription || "",
      images: [imageUrl],
    },
  };
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/ungarov_logo.svg`,
  image: DEFAULT_OG_IMAGE,
  email: "ungarov.academy@gmail.com",
  sameAs: ["https://t.me/ungarovacademy", "https://instagram.com/ungarov.academy"],
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: languages,
  publisher: {
    "@id": ORGANIZATION_ID,
  },
};

export function cleanSeoText(value?: string): string {
  return (value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Keep metadata and JSON-LD image URLs absolute and valid.
export function seoImageUrl(image?: string): string {
  if (image) {
    try {
      const url = new URL(image, SITE_URL);
      if (url.hostname === new URL(SITE_URL).hostname && ["/og-image.png", "/readme-banner.png"].includes(url.pathname)) return DEFAULT_OG_IMAGE;
      if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    } catch { /* use the site cover */ }
  }
  return DEFAULT_OG_IMAGE;
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
