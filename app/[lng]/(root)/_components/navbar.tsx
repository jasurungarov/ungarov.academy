"use client";

import LanguageDropdown from "@/components/shared/language-dropdown";
import Logo from "@/components/shared/logo";
import ModeToggle from "@/components/shared/mode-toggle";
import UserBox from "@/components/shared/user-box";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/constants";
import { useCart } from "@/hooks/use-cart";
import useTranslate from "@/hooks/use-translate";
import { cn } from "@/lib/utils";
import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { LogIn, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import GlobalSearch from "./global-search";
import Mobile from "./mobile";
import Notification from '@/components/shared/notification'

function Navbar() {
  const t = useTranslate();
  const pathname = usePathname();
  const { lng } = useParams();
  const { cartsLength } = useCart();

  
  return (
    <>
    <div className="fixed inset-0 top-8 z-40 h-16 bg-background/70 backdrop-blur-xl sm:top-9">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between border-y px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Logo />
          <div className="hidden items-center gap-3 border-l pl-2 md:flex">
            {navLinks.map((nav) => (
              <Link
                href={`/${lng}${nav.route ? "/" + nav.route : ""}`}
                key={nav.route}
                className={cn(
                  "font-medium transition-all hover:text-green-500 hover:underline",
                  pathname === `/${lng}/${nav.route}` && "text-green-500",
                )}>
                {t(nav.name)}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 md:border-r md:pr-3">
            <div className="hidden md:flex">
              <GlobalSearch />
              <LanguageDropdown />
              <Notification />
              <Button
                size={"icon"}
                variant={cartsLength() ? "secondary" : "ghost"}
                asChild
                className="relative">
                <Link href={`/${lng}/shopping/cart`} aria-label='shopping-cart'>
                  <ShoppingCart size={20}/>
                  {cartsLength() ? (
                    <div className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-destructive">
                      {cartsLength()}
                    </div>
                  ) : null}
                </Link>
              </Button>
            </div>
            <Mobile />
            <ModeToggle />
          </div>
          <SignedIn>
            <UserBox />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
             <Button size={'default'} rounded={'full'} className='hidden font-semibold md:flex'>
                {t("logIn")}
              </Button>
            </SignInButton>
            <SignInButton mode="modal">
              <Button size={"icon"} variant={"ghost"} className="md:hidden">
                <LogIn />
              </Button>
            </SignInButton>
          </SignedOut>
        </div>
      </div>
    </div>
    </>
  );
}

export default Navbar;
