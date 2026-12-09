import { clerkMiddleware } from "@clerk/nextjs/server";
import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";

const locales = ["en", "ru", "uz", "tr", "ky"];
const intlMiddleware = createMiddleware({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
  alternateLinks: false,
});

const localePath = /^\/(en|ru|uz|tr|ky)(\/.*)?$/;
const publicPath = /^(?:\/|\/(?:courses|blogs|instructors|consulting|agency|contacts|reserved|privacy-policy|shopping\/cart)\/?|\/(?:course|blogs|instructors)\/[^/]+\/?|\/(?:sign-in|sign-up)(?:\/.*)?|\/api\/(?:contact|webhook|uploadthing)\/?)$/;

// Keep all existing account, payment and application routes protected.
// Unknown GET/HEAD page paths must reach Next.js's 404 instead of sign-in.
const protectedPath = /^\/(?:admin|instructor|profile|dashboard|become-instructor|shopping|api)(?:\/|$)/;

export default clerkMiddleware(async (auth, request) => {
  const match = localePath.exec(request.nextUrl.pathname);
  if (!match) {
    // Never route an unlocalized API or POST through a locale redirect.
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new NextResponse(null, { status: 404 });
    }
    if (/^\/(?:api|trpc)(?:\/|$)/.test(request.nextUrl.pathname)) {
      return new NextResponse(null, { status: 404 });
    }
    return intlMiddleware(request);
  }

  const [, lng, tail = "/"] = match;
  const isRead = request.method === "GET" || request.method === "HEAD";
  if (!publicPath.test(tail) && (!isRead || protectedPath.test(tail))) {
    const session = await auth();
    if (!session.userId) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new NextResponse(null, { status: 401 });
      }
      const signIn = new URL(`/${lng}/sign-in`, request.url);
      signIn.searchParams.set("redirect_url", request.url);
      return NextResponse.redirect(signIn);
    }
  }

  // Localized paths already map to the App Router. Preserve Clerk's
  // authentication headers and never rewrite localized Server Action POSTs.
  const response = NextResponse.next();
  if (request.method === "GET" && request.cookies.get("NEXT_LOCALE")?.value !== lng) {
    response.cookies.set("NEXT_LOCALE", lng, { path: "/", sameSite: "lax" });
  }
  return response;
});

export const config = {
  matcher: ["/:lng(en|ru|uz|tr|ky)/:path*", "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|xml|txt)).*)", "/(api|trpc)(.*)"],
};
