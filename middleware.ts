import { authMiddleware } from "@clerk/nextjs";
import createMiddleware from "next-intl/middleware";
import type { NextFetchEvent, NextRequest } from "next/server";

const intlMiddleware = createMiddleware({
  locales: ["en", "ru", "uz", "tr", "ky"],
  defaultLocale: "en",
  localePrefix: "always",
  alternateLinks: false,
});

// Explicitly localized auth routes already match the App Router filesystem.
const localizedRoute = /^\/(?:en|ru|uz|tr|ky)(?:\/|$)/;
const localizedAuthRoute = /^\/(?:en|ru|uz|tr|ky)\/(admin|instructor|profile|dashboard|sign-in|sign-up)(?:\/|$)/;

const clerkAuthMiddleware = authMiddleware({
  beforeAuth: (req) => {
    // Avoid a redundant locale rewrite on routes that need Clerk session headers.
    if (localizedAuthRoute.test(req.nextUrl.pathname) ||
        (req.method === "POST" && localizedRoute.test(req.nextUrl.pathname))) return;
    return intlMiddleware(req);
  },

  publicRoutes: [
    "/:lng",
    "/:lng/courses",
    "/:lng/course/:slug",
    "/:lng/blogs",
    "/:lng/blogs/:slug",
    "/:lng/consulting",
    "/:lng/agency",
    "/:lng/contacts",
    "/:lng/api/uploadthing",
    "/:lng/instructors",
    "/:lng/instructors/:instructorId",
    "/:lng/shopping/cart",
    "/:lng/sign-in",
    "/:lng/sign-in/:path*",
    "/:lng/sign-up",
    "/:lng/sign-up/:path*",
    "/:lng/reserved",
    "/:lng/privacy-policy",
  ],

  ignoredRoutes: ["/en/api/webhook", "/:lng/api/contact"],
});

export default async function middleware(req: NextRequest, event: NextFetchEvent) {
  const response = await clerkAuthMiddleware(req, event);
  const match = localizedAuthRoute.exec(req.nextUrl.pathname);
  if (match || (req.method === "POST" && localizedRoute.test(req.nextUrl.pathname))) {
    const location = response instanceof Response ? response.headers.get("location") : null;
    console.log("[auth:middleware]", {
      route: match?.[1] || "localized-post",
      method: req.method,
      sessionCookiePresent: req.cookies.has("__session"),
      status: response instanceof Response ? response.status : null,
      forwardedAuthStatus: response instanceof Response
        ? response.headers.get("x-middleware-request-x-clerk-auth-status")
        : null,
      redirect: Boolean(location),
      redirectToSignIn: Boolean(location && /\/sign-in(?:[/?]|$)/.test(new URL(location, req.url).pathname)),
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
