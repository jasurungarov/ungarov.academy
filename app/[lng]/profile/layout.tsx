import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

import Navbar from "@/components/shared/navbar";
import Sidebar from "@/components/shared/sidebar";
import { ChildProps } from "@/types";

function Layout({ children }: ChildProps) {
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

export default Layout;
