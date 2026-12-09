"use client";

import { SignIn } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useTheme } from "next-themes";
import { useParams } from "next/navigation";

export default function Page() {
  const { resolvedTheme } = useTheme();
  const { lng } = useParams<{ lng: string }>();

  return (
    <SignIn
      appearance={{ baseTheme: resolvedTheme === "dark" ? dark : undefined }}
      routing="path"
      path={`/${lng}/sign-in`}
      signUpUrl={`/${lng}/sign-up`}
      signInFallbackRedirectUrl={`/${lng}/?auth_event=login`}
      signUpFallbackRedirectUrl={`/${lng}/?auth_event=sign_up`}
    />
  );
}
