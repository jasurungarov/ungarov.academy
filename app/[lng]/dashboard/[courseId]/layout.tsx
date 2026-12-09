import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import type { Metadata } from "next";
import ReviewModal from "@/components/modals/review.modal";
import { ChildProps } from "@/types";
import Navbar from "./_components/navbar";
import Sidebar from "./_components/sidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

interface Props extends ChildProps {
  params: { lng: string; courseId: string };
}
function Layout({ params: { courseId, lng }, children }: Props) {
  return (
    <div className="relative">
      <Navbar />
      <div className=" mt-8 flex">
        <Sidebar courseId={courseId} lng={lng} />
        <section className="flex min-h-screen flex-1 flex-col px-4 pb-6 pt-24 max-md:pb-14 sm:px-14 lg:mt-4">
          <div className="mx-auto w-full max-w-5xl lg:max-w-full">
            {children}
          </div>
        </section>
      </div>
      <ReviewModal />
    </div>
  );
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Layout>[0]>) {
  return Layout(await resolveRouteProps<Parameters<typeof Layout>[0]>(props));
}
