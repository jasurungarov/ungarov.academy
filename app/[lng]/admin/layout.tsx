import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getRole } from "@/actions/user.action";
import type { Metadata } from "next";
import Navbar from '@/components/shared/navbar'
import Sidebar from '@/components/shared/sidebar'
import { ChildProps } from '@/types'

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function Layout({ children, params: { lng } }: ChildProps & { params: { lng: string } }) {
  const { userId } = await auth();
  console.log("[auth:layout]", { route: "admin", signedIn: Boolean(userId) });
  if (!userId) redirect(`/${lng}/sign-in`);
  const user = await getRole(userId);
  console.log("[auth:role]", { route: "admin", found: Boolean(user), allowed: Boolean(user?.isAdmin) });
  if (!user?.isAdmin) redirect(`/${lng}`);

	return (
		<>
			<Navbar />
			<Sidebar page='admin' />
			<main className='mt-8 w-full p-4 pl-[320px] pt-[10vh]'>
				<div className='size-full rounded-md bg-secondary px-4 pb-4'>
					{children}
				</div>
			</main>
		</>
	)
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Layout>[0]>) {
  return Layout(await resolveRouteProps<Parameters<typeof Layout>[0]>(props));
}
