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
import Link from "next/link";
import { localizedPath } from "@/lib/seo-paths";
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
      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="learning-paths">
        <h2 id="learning-paths" className="font-space-grotesk text-2xl font-bold sm:text-3xl">{t("seoExploreTitle")}</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">{t("seoExploreText")}</p>
        <nav className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          {[
            { path: "/courses", label: t("seoCoursesTitle") },
            { path: "/blogs", label: t("seoBlogsTitle") },
            { path: "/instructors", label: t("seoInstructorsTitle") },
            { path: "/contacts", label: t("seoContactTitle") },
          ].map(({ path, label }) => <Link key={path} href={localizedPath(params.lng, path)} className="font-medium text-primary underline underline-offset-4">{label}</Link>)}
        </nav>
      </section>
    </>
  );
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Page>[0]>) {
  return Page(await resolveRouteProps<Parameters<typeof Page>[0]>(props));
}

export async function generateMetadata(props: AsyncRouteProps<Parameters<typeof generateMetadataResolved>[0]>) {
  return generateMetadataResolved(await resolveRouteProps<Parameters<typeof generateMetadataResolved>[0]>(props));
}
