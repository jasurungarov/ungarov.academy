"use client";

import { IBlogDB } from '@/app.types'
import { blogCategory, blogTag } from '@/constants'
import useTranslate from '@/hooks/use-translate'
import { getReadingTime } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarDays, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

interface Props {
  blog: IBlogDB;
}

function BlogHeader({ blog }: Props) {
  const t = useTranslate();
  const { lng } = useParams<{ lng: string }>();
  const categoryLabel = blogCategory.find((c) => c.name === blog.category)?.label;
  const tagLabel = blogTag.find((tag) => tag.name === blog.tag)?.label;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Link
          href={`/${lng}/blogs?category=${encodeURIComponent(blog.category)}`}
          className="rounded-full border border-amber-500/30 bg-amber-500/5 px-3 py-1 text-xs font-medium text-amber-500 transition-colors hover:bg-amber-500/10">
          {categoryLabel ? t(categoryLabel) : blog.category}
        </Link>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground">
          {tagLabel ? t(tagLabel) : blog.tag}
        </span>
      </div>

      <h1 className="mt-5 font-space-grotesk text-3xl font-bold leading-tight sm:text-4xl md:text-5xl lg:text-[56px]">
        {blog.title}
      </h1>

      <p className="mt-4 max-w-2xl text-muted-foreground sm:text-lg">
        {blog.description}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-5 gap-y-3 border-t border-white/10 pt-5">
        {blog.author && <div className="flex items-center gap-2.5">
          <Image
            src={blog.author.picture || "/ungarov_logo.svg"}
            alt={blog.author.fullName}
            width={36}
            height={36}
            className="rounded-full object-cover ring-2 ring-green-500/20"
          />
          <span className="text-sm font-medium">{blog.author.fullName}</span>
        </div>}

        <span className="h-4 w-px bg-white/10 max-sm:hidden" />

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="size-4" />
          {format(new Date(blog.createdAt), "MMM dd, yyyy")}
        </div>

        <span className="h-4 w-px bg-white/10 max-sm:hidden" />

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="size-4" />
          {getReadingTime(blog.content)} {t("minRead")}
        </div>
      </div>
    </div>
  );
}

export default BlogHeader;
