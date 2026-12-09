import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { getRole } from "@/actions/user.action";
import type { Metadata } from "next";
import { ChildProps } from "@/types";
import Navbar from "../../../components/shared/navbar";
import Sidebar from "../../../components/shared/sidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function Layout({ children, params: { lng } }: ChildProps & { params: { lng: string } }) {
  const { userId } = auth();
  console.log("[auth:layout]", { route: "instructor", signedIn: Boolean(userId) });
  if (!userId) redirect(`/${lng}/sign-in`);
  const user = await getRole(userId);
  console.log("[auth:role]", { route: "instructor", found: Boolean(user), allowed: user?.role === "instructor" });
  if (user?.role !== "instructor") redirect(`/${lng}`);

  return (
    <>
      <Navbar />
      <Sidebar page="instructor" />
      <main className="mt-8 w-full p-4 pl-[320px] pt-[10vh]">
        <div className="size-full rounded-md bg-secondary px-4 pb-4">
          {children}
        </div>
      </main>
    </>
  );
}

export default Layout;
