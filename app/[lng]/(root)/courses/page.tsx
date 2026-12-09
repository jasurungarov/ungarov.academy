import { parsePage, queryText } from "@/lib/seo-paths";
import { notFound } from "next/navigation";
import { getAllCourses } from "@/actions/course.action";
import { ICourse, SearchParamsProps } from "@/app.types";
import JsonLd from "@/components/shared/json-ld";
import TopBar from "@/components/shared/top-bar";
import {
  createSeoMetadata,
  getCourseSeoLocale,
  getListingPath,
  SITE_URL,
} from "@/lib/seo";
import { Metadata } from "next";
import AllCourses from "./_components/all-courses";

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
    "allCourses",
    "allCourseDescription",
    getListingPath("/courses", searchParams, ["page", "filter", "q"]),
    !(queryText(searchParams.filter) || queryText(searchParams.q)),
  );
}

async function Page({ searchParams }: SearchParamsProps) {
  const page = parsePage(searchParams.page);
  if (page === null) notFound();
  const resultJSON = await getAllCourses({
    page,
    filter: queryText(searchParams.filter),
    searchQuery: queryText(searchParams.q),
  });

  const result = JSON.parse(JSON.stringify(resultJSON));
  if (page > 1 && result.courses.length === 0) notFound();

  const courseListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: result.courses.map((course: ICourse, index: number) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/${getCourseSeoLocale(course.language)}/course/${course._id}`,
    })),
  };

  return (
    <>
      {!searchParams.q &&
        !searchParams.filter &&
        (!searchParams.page || searchParams.page === "1") &&
        result.courses.length >= 3 && <JsonLd data={courseListSchema} />}

      <TopBar label="allCourses" description="allCourseDescription" />
      <AllCourses result={result} />
    </>
  );
}

export default Page;
