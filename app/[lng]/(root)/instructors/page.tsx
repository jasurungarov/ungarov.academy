import { parsePage } from "@/lib/seo-paths";
import { notFound } from "next/navigation";
import { getAdminInstructors } from "@/actions/user.action";
import { SearchParamsProps } from "@/app.types";
import InstructorCard from "@/components/cards/instructor.card";
import Pagination from "@/components/shared/pagination";
import TopBar from "@/components/shared/top-bar";
import { createSeoMetadata, getListingPath } from "@/lib/seo";
import { Metadata } from "next";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { lng: string };
  searchParams: Record<string, string | undefined>;
}): Promise<Metadata> {
  if (parsePage(searchParams.page) === null) return { robots: { index: false, follow: false } };
  return createSeoMetadata(
    params.lng,
    "allInstructors",
    "allInstructorsDescription",
    getListingPath("/instructors", searchParams, ["page"]),
  );
}

async function Page({ searchParams }: SearchParamsProps) {
  const page = parsePage(searchParams.page);
  if (page === null) notFound();
  const instructorData = await getAdminInstructors({ page, pageSize: 8 });
  if (page > 1 && instructorData.instructors.length === 0) notFound();

  return (
    <>
      <TopBar label="allInstructors" description="allInstructorsDescription" />

      <div className="container mx-auto mt-12 max-w-6xl">
        <div className="mt-4 grid grid-cols-4 gap-4">
          {instructorData.instructors.map((instructor) => (
            <InstructorCard
              key={instructor._id}
              instructor={JSON.parse(JSON.stringify(instructor))}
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

export default Page;
