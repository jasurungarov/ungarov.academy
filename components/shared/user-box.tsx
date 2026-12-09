"use client";

import useTranslate from "@/hooks/use-translate";
import useUser from "@/hooks/use-user";
import { SignOutButton, useUser as useClerkUser } from "@clerk/nextjs";
import { DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Avatar, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";

function UserBox() {
  const { user } = useUser();
  const { user: clerkUser } = useClerkUser();
  const { lng } = useParams<{ lng: string }>();
  const t = useTranslate();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar className="size-10 cursor-pointer">
          <AvatarImage src={user?.picture || clerkUser?.imageUrl} />
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-80"
        align="start"
        alignOffset={11}
        forceMount>
        <div className="flex flex-col space-y-4 p-2">
          <p className="text-xs font-medium leading-none text-muted-foreground">
            {user?.email || clerkUser?.primaryEmailAddress?.emailAddress}
          </p>

          <div className="flex items-center gap-x-2">
            <div className="rounded-md bg-secondary p-1">
              <Avatar className="size-8">
                <AvatarImage src={user?.picture || clerkUser?.imageUrl} />
              </Avatar>
            </div>

            <div className="space-y-1">
              <p className="line-clamp-1 font-space-grotesk text-sm">
                {user?.fullName || clerkUser?.fullName}
              </p>
            </div>
          </div>
        </div>

        <DropdownMenuSeparator />

        {user?.isAdmin && (
          <Link href={`/${lng}/admin`} prefetch={false}>
            <DropdownMenuItem className="w-full cursor-pointer text-muted-foreground">
              {t("admin")}
            </DropdownMenuItem>
          </Link>
        )}
        {user?.role === "instructor" && (
          <Link href={`/${lng}/instructor`} prefetch={false}>
            <DropdownMenuItem className="w-full cursor-pointer text-muted-foreground">
              {t("instructor")}
            </DropdownMenuItem>
          </Link>
        )}

        <Link href={`/${lng}/profile`} prefetch={false}>
          <DropdownMenuItem className="w-full cursor-pointer text-muted-foreground">
            {t("manageAccount")}
          </DropdownMenuItem>
        </Link>
        <DropdownMenuItem
          asChild
          className="w-full cursor-pointer text-muted-foreground">
          <SignOutButton>{t("logout")}</SignOutButton>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserBox;
