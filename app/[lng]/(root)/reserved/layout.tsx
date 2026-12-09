import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: { lng: string } }): Promise<Metadata> {
  return createSeoMetadata(params.lng, "copyright", "rightsS1Text", "/reserved");
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
