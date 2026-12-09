import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { notFound } from "next/navigation";
import { parsePage } from "@/lib/seo-paths";
import { getCourses } from "@/actions/course.action";
import { getUserById } from "@/actions/user.action";
import { SearchParamsProps } from "@/app.types";
import CourseCard from "@/components/cards/course.card";
import JsonLd from "@/components/shared/json-ld";
import NoResult from "@/components/shared/no-result";
import TopBar from "@/components/shared/top-bar";
import { translation } from "@/i18n/server";
import { cleanSeoText, createDynamicSeoMetadata, SITE_URL } from "@/lib/seo";
import { Metadata } from "next";
import Image from "next/image";
import { FaList } from "react-icons/fa";
import { PiStudentBold } from "react-icons/pi";
import SocialMedia from "./_components/social-media";

async function generateMetadataResolved({
  params,
}: {
  params: { lng: string; instructorId: string };
}): Promise<Metadata> {
  const user = await getUserById(params.instructorId);
  const { t } = await translation(params.lng);

  if (!user || user.role !== "instructor") {
    return {
      title: t("notFound"),
      robots: { index: false, follow: false },
    };
  }

  return createDynamicSeoMetadata({
    locale: "uz",
    title: `${user.fullName} — ${t("singleInstructor")}`,
    description: user.bio,
    path: `/instructors/${encodeURIComponent(params.instructorId)}`,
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

  const user = await getUserById(params.instructorId);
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
      image: user.picture,
      url: profileUrl,
    },
  };

  return (
    <>
      {params.lng === "uz" && user.role === "instructor" && (
        <JsonLd data={profileSchema} />
      )}
      <TopBar label="singleInstructor" extra={user.fullName} />

      <div className="container mx-auto mt-12 max-w-6xl">
        <div className="mt-6 flex items-center gap-6 max-md:flex-col">
          <Image
            src={user.picture}
            alt={user.fullName}
            width="155"
            height="155"
            className="rounded-md max-md:self-start"
          />
          <div className="flex flex-1 flex-col space-y-2">
            <h2 className="font-space-grotesk text-3xl font-bold">
              {user.fullName}
            </h2>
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
            <SocialMedia user={JSON.parse(JSON.stringify(user))} />
          </div>
        </div>

        <h1 className="mt-4 text-center font-space-grotesk text-4xl font-bold">
          {t("allCourses")}
        </h1>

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
