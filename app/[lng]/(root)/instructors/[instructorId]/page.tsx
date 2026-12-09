import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { notFound } from "next/navigation";
import { parsePage } from "@/lib/seo-paths";
import { getCourses } from "@/actions/course.action";
import User from "@/database/user.model";
import { connectToDatabase } from "@/lib/mongoose";
import { cache } from "react";
import { SearchParamsProps } from "@/app.types";
import CourseCard from "@/components/cards/course.card";
import JsonLd from "@/components/shared/json-ld";
import NoResult from "@/components/shared/no-result";
import Pagination from "@/components/shared/pagination";
import TopBar from "@/components/shared/top-bar";
import { translation } from "@/i18n/server";
import { breadcrumbSchema, cleanSeoText, createDynamicSeoMetadata, seoImageUrl, SITE_URL } from "@/lib/seo";
import { Metadata } from "next";
import Image from "next/image";
import { FaList } from "react-icons/fa";
import { PiStudentBold } from "react-icons/pi";
import SocialMedia from "./_components/social-media";

const getPublicInstructor = cache(async (id: string) => {
  await connectToDatabase();
  return User.findOne({ clerkId: id, role: "instructor" })
    .select("clerkId role fullName picture bio website github linkedin youtube");
});

async function generateMetadataResolved({
  params,
  searchParams,
}: {
  params: { lng: string; instructorId: string };
  searchParams: Record<string, string | undefined>;
}): Promise<Metadata> {
  const page = parsePage(searchParams.page);
  if (page === null) return { robots: { index: false, follow: false } };
  const user = await getPublicInstructor(params.instructorId);
  const { t } = await translation("uz");

  if (!user || user.role !== "instructor") {
    return {
      title: t("notFound"),
      robots: { index: false, follow: false },
    };
  }

  return createDynamicSeoMetadata({
    locale: "uz",
    title: `${user.fullName} — ${t("singleInstructor")}${page > 1 ? ` — ${t("seoPageLabel")} ${page}` : ""}`,
    description: user.bio,
    path: `/instructors/${encodeURIComponent(params.instructorId)}${page > 1 ? `?page=${page}` : ""}`,
    image: user.picture,
    type: "profile",
  });
}

interface Props extends SearchParamsProps {
  params: { lng: string; instructorId: string };
}
async function Page({ params, searchParams }: Props) {
  const { t } = await translation(params.lng);
  const page = parsePage(searchParams.page);
  if (page === null) notFound();

  const user = await getPublicInstructor(params.instructorId);
  if (!user || user.role !== "instructor") notFound();
  const result = await getCourses({
    clerkId: params.instructorId,
    page,
    pageSize: 6,
    publishedOnly: true,
  });
  if (page > 1 && result.courses.length === 0) notFound();

  const profileUrl = `${SITE_URL}/uz/instructors/${encodeURIComponent(params.instructorId)}`;

  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": profileUrl,
    url: profileUrl,

    mainEntity: {
      "@type": "Person",
      "@id": `${profileUrl}#person`,
      name: user.fullName,
      description: cleanSeoText(user.bio),
      image: seoImageUrl(user.picture),
      url: profileUrl,
    },
  };

  return (
    <>
      {params.lng === "uz" && page === 1 && user.role === "instructor" && (
        <>
          <JsonLd data={profileSchema} />
          <JsonLd data={breadcrumbSchema([
            { name: t("home"), url: `${SITE_URL}/uz` },
            { name: t("allInstructors"), url: `${SITE_URL}/uz/instructors` },
            { name: user.fullName, url: profileUrl },
          ])} />
        </>
      )}
      <TopBar label="allInstructors" extra={user.fullName} parentHref={`/${params.lng}/instructors`} />

      <div className="container mx-auto mt-12 max-w-6xl">
        <div className="mt-6 flex items-center gap-6 max-md:flex-col">
          <Image
            src={user.picture || "/ungarov_logo.svg"}
            alt={user.fullName || "Ungarov Academy"}
            width="155"
            height="155"
            className="rounded-md max-md:self-start"
          />
          <div className="flex flex-1 flex-col space-y-2">
            <h1 className="font-space-grotesk text-3xl font-bold">
              {user.fullName}
            </h1>
            <p className="line-clamp-2 text-muted-foreground">{user.bio}</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <PiStudentBold />
                <span className="font-space-grotesk font-bold">
                  {result.totalStudents} {t("students")}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <FaList />
                <span className="font-space-grotesk font-bold">
                  {result.totalCourses} {t("courses")}
                </span>
              </div>
            </div>
            <SocialMedia user={{ github: user.github, linkedin: user.linkedin, youtube: user.youtube, website: user.website }} />
          </div>
        </div>

        <h2 className="mt-4 text-center font-space-grotesk text-4xl font-bold">
          {t("allCourses")}
        </h2>

        {result.courses.length === 0 && (
          <NoResult
            title={t("noCourses")}
            description={t("noCourseDescription")}
          />
        )}

        <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {result.courses.map((course, index) => {
            const data = JSON.parse(JSON.stringify(course));
            return <CourseCard key={index} {...data} />;
          })}
        </div>
        <div className="mt-6"><Pagination pageNumber={page} isNext={result.isNext} /></div>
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
