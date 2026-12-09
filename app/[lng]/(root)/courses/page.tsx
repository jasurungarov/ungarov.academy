import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { translation } from "@/i18n/server";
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
    "seoCoursesTitle",
    "allCourseDescription",
    getListingPath("/courses", searchParams, ["page", "filter", "q"]),
    !(queryText(searchParams.filter) || queryText(searchParams.q)),
  );
}

async function Page({ params, searchParams }: SearchParamsProps & { params: { lng: string } }) {
  const { t } = await translation(params.lng);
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

      <TopBar label="allCourses" description="allCourseDescription" translated={{ label: t("seoCoursesTitle"), description: t("allCourseDescription"), home: t("home") }} />
      <AllCourses result={result} />
    </>
  );
}

export async function generateMetadata(props: AsyncRouteProps<Parameters<typeof generateMetadataResolved>[0]>) {
  return generateMetadataResolved(await resolveRouteProps<Parameters<typeof generateMetadataResolved>[0]>(props));
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Page>[0]>) {
  return Page(await resolveRouteProps<Parameters<typeof Page>[0]>(props));
}
