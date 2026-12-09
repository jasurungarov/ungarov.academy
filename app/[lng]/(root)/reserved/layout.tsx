import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  return createSeoMetadata(lng, "termsOfService", "rightsS1Text", "/reserved");
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
