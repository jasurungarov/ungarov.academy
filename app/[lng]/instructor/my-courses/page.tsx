import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { getCourses } from "@/actions/course.action";
import { SearchParamsProps } from "@/app.types";
import InstructorCourseCard from "@/components/cards/instructor-course.card";
import Pagination from "@/components/shared/pagination";
import { auth } from "@clerk/nextjs/server";
import Header from "../../../../components/shared/header";

async function Page({ searchParams }: SearchParamsProps) {
  const { userId } = await auth();
  const page = searchParams.page ? +searchParams.page : 1;
  const result = await getCourses({ clerkId: userId!, page });

  return (
    <>
      <Header title="My courses" description="Here are your latest courses" />
      <div className="mt-4 grid grid-cols-3 gap-4">
        {result.courses.map((item) => (
          <InstructorCourseCard
            key={item._id}
            course={JSON.parse(JSON.stringify(item))}
          />
        ))}
      </div>
      <div className="mt-6">
        <Pagination pageNumber={page} isNext={result.isNext} />
      </div>
    </>
  );
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Page>[0]>) {
  return Page(await resolveRouteProps<Parameters<typeof Page>[0]>(props));
}
