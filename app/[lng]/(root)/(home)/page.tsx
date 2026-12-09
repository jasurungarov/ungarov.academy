import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { getFeaturedCourses } from "@/actions/course.action";
import { getPublicInstructors } from "@/actions/user.action";
import JsonLd from "@/components/shared/json-ld";
import {
  createSeoMetadata,
  organizationSchema,
  websiteSchema,
} from "@/lib/seo";
import type { Metadata } from "next";
import { translation } from "@/i18n/server";
import Categories from "./_components/categories";
import FeaturedCourses from "./_components/featured-courses";
import Hero from "./_components/hero";
import Instructor from "./_components/instructor";
import LearningJourney from "./_components/learning-journey";
import LeavesLazy from "./_components/leaves-lazy";

async function generateMetadataResolved({
  params,
}: {
  params: { lng: string };
}): Promise<Metadata> {
  return createSeoMetadata(
    params.lng,
    "seoHomeTitle",
    "seoHomeDescription",
    "",
  );
}

async function Page({ params }: { params: { lng: string } }) {
  const [{ t }, courses, instructorData] = await Promise.all([
    translation(params.lng),
    getFeaturedCourses(),
    getPublicInstructors({ pageSize: 4 }),
  ]);

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />

      <LeavesLazy />
      <Hero
        lng={params.lng}
        title={t("heroTitle")}
        titleSpan={t("heroTitleSpan")}
        description={t("heroDescription")}
        findCourses={t("findCourses")}
        blogs={t("blogs")}
        imageAlt={t("heroImageAlt")}
      />
      <FeaturedCourses courses={JSON.parse(JSON.stringify(courses))} />
      <Categories />
      <Instructor
        instructors={instructorData.instructors}
      />
      <LearningJourney />
    </>
  );
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Page>[0]>) {
  return Page(await resolveRouteProps<Parameters<typeof Page>[0]>(props));
}

export async function generateMetadata(props: AsyncRouteProps<Parameters<typeof generateMetadataResolved>[0]>) {
  return generateMetadataResolved(await resolveRouteProps<Parameters<typeof generateMetadataResolved>[0]>(props));
}
