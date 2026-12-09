import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seo";

async function generateMetadataResolved({ params }: { params: { lng: string } }): Promise<Metadata> {
  return createSeoMetadata(params.lng, "copyright", "rightsS1Text", "/reserved");
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export async function generateMetadata(props: AsyncRouteProps<Parameters<typeof generateMetadataResolved>[0]>) {
  return generateMetadataResolved(await resolveRouteProps<Parameters<typeof generateMetadataResolved>[0]>(props));
}
