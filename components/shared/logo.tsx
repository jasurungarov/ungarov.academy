"use client";

import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

function Logo() {
  const { lng } = useParams();
  return (
    <Link href={`/${lng || "en"}`} className="flex items-center gap-2">
      <Image
        src={"/ungarov_logo.svg"}
        alt="Ungarov Academy"
        width={40}
        height={40}
        className="mb-2"
      />
      <span className="font-space-grotesk text-3xl font-bold">Ungarov</span>
    </Link>
  );
}

export default Logo;
