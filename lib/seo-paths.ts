import { fallbackLng, languages } from "@/i18n/settings";

export const SITE_URL = "https://ungarovacademy.uz";

export function localizedPath(locale: string, path = ""): string {
  const lng = languages.includes(locale) ? locale : fallbackLng;
  return "/" + lng + (path === "/" ? "" : path);
}

export function localizedUrl(locale: string, path = ""): string {
  return SITE_URL + localizedPath(locale, path);
}

export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(languages.map((lng) => [lng, localizedUrl(lng, path)])),
    "x-default": localizedUrl(fallbackLng, path),
  };
}

const COURSE_LOCALES: Record<string, string> = {
  uzbek: "uz", kyrgyz: "ky", english: "en", russian: "ru", turkish: "tr",
};

export function getCourseSeoLocale(language?: string): string {
  const value = typeof language === "string" ? language.trim().toLowerCase() : "";
  return languages.includes(value) ? value : COURSE_LOCALES[value] || "uz";
}

export function coursePath(id: string, language?: string): string {
  return localizedPath(getCourseSeoLocale(language), "/course/" + id.toLowerCase());
}

export function blogPath(slug: string): string {
  return localizedPath("uz", "/blogs/" + encodeURIComponent(slug));
}

export function instructorPath(id: string): string {
  return localizedPath("uz", "/instructors/" + encodeURIComponent(id));
}

export function parsePage(value: unknown): number | null {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value)) return null;
  const page = Number(value);
  return Number.isSafeInteger(page) && page <= 10000 ? page : null;
}

export function queryText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 200) : undefined;
}

export function escapeSearchRegex(value: string): string {
  return value.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
}
