import { IBlogDB } from '@/app.types'
import Image from "next/image";

interface Props {
  blog: IBlogDB;
}

function CoverImage({ blog }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="relative mt-8 overflow-hidden rounded-[28px] border border-white/10">
        <Image
          src={blog.coverImage}
          alt={blog.title}
          width={1120}
          height={595}
          sizes="(max-width: 1152px) 100vw, 1120px"
          priority
          className="h-auto w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />
      </div>
    </div>
  );
}

export default CoverImage;