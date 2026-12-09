import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { getIsPurchase } from '@/actions/course.action'
import { getLastLesson } from "@/actions/lesson.action";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

interface Props {
  params: { courseId: string; lng: string };
}
async function Page({ params: { courseId, lng } }: Props) {
  const { userId } = await auth();
  const isPurchase = await getIsPurchase(userId!, courseId)

	if (!isPurchase) return redirect(`/course/${courseId}`)
  const { lessonId, sectionId } = await getLastLesson(userId!, courseId);

  return redirect(`/${lng}/dashboard/${courseId}/${lessonId}?s=${sectionId}`);
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Page>[0]>) {
  return Page(await resolveRouteProps<Parameters<typeof Page>[0]>(props));
}
