import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/shared/navbar";
import Sidebar from "@/components/shared/sidebar";
import { ChildProps } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function Layout({ children, params: { lng } }: ChildProps & { params: { lng: string } }) {
  const { userId } = await auth();
  console.log("[auth:layout]", { route: "profile", signedIn: Boolean(userId) });
  if (!userId) redirect(`/${lng}/sign-in`);

  return (
    <>
      <Navbar isProfile />
      <Sidebar page="user" />
      <main className="mt-8 w-full p-4 pl-[320px] pt-[10vh]">
        <div className="size-full rounded-md bg-secondary px-4 pb-4 max-md:pl-20">
          {children}
        </div>
      </main>
    </>
  );
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Layout>[0]>) {
  return Layout(await resolveRouteProps<Parameters<typeof Layout>[0]>(props));
}
