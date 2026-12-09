import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { translation } from "@/i18n/server";
import { parsePage } from "@/lib/seo-paths";
import { notFound } from "next/navigation";
import { getPublicInstructors } from "@/actions/user.action";
import { SearchParamsProps } from "@/app.types";
import InstructorCard from "@/components/cards/instructor.card";
import Pagination from "@/components/shared/pagination";
import TopBar from "@/components/shared/top-bar";
import { createSeoMetadata, getListingPath } from "@/lib/seo";
import { Metadata } from "next";

async function generateMetadataResolved({
  params,
  searchParams,
}: {
  params: { lng: string };
  searchParams: Record<string, string | undefined>;
}): Promise<Metadata> {
  if (parsePage(searchParams.page) === null) return { robots: { index: false, follow: false } };
  return createSeoMetadata(
    params.lng,
    "seoInstructorsTitle",
    "allInstructorsDescription",
    getListingPath("/instructors", searchParams, ["page"]),
  );
}

async function Page({ params, searchParams }: SearchParamsProps & { params: { lng: string } }) {
  const { t } = await translation(params.lng);
  const page = parsePage(searchParams.page);
  if (page === null) notFound();
  const instructorData = await getPublicInstructors({ page, pageSize: 8 });
  if (page > 1 && instructorData.instructors.length === 0) notFound();

  return (
    <>
      <TopBar label="allInstructors" description="allInstructorsDescription" translated={{ label: t("seoInstructorsTitle"), description: t("allInstructorsDescription"), home: t("home") }} />

      <div className="container mx-auto mt-12 max-w-6xl">
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {instructorData.instructors.map((instructor) => (
            <InstructorCard
              key={instructor._id}
              instructor={instructor}
            />
          ))}
        </div>
        <div className="mt-4">
          <Pagination isNext={instructorData.isNext} pageNumber={page} />
        </div>
      </div>
    </>
  );
}

export async function generateMetadata(props: AsyncRouteProps<Parameters<typeof generateMetadataResolved>[0]>) {
  return generateMetadataResolved(await resolveRouteProps<Parameters<typeof generateMetadataResolved>[0]>(props));
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Page>[0]>) {
  return Page(await resolveRouteProps<Parameters<typeof Page>[0]>(props));
}
