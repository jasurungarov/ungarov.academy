
import type { MetadataRoute } from "next";
import { languages } from "@/i18n/settings";
import { connectToDatabase } from "@/lib/mongoose";
import Course from "@/database/course.model";
import Blog from "@/database/blog.model";
import User from "@/database/user.model";

export const dynamic = "force-dynamic";

import { SITE_URL, localizedUrl, coursePath, blogPath, instructorPath } from "@/lib/seo-paths";

const STATIC_ROUTES = [
  "",
  "/courses",
  "/blogs",
  "/contacts",
  "/instructors",
  "/reserved",
  "/privacy-policy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = languages.flatMap(
    (lng) =>
      STATIC_ROUTES.map((route) => ({
        url: localizedUrl(lng, route),
      }))
  );

  await connectToDatabase();

  const [courses, blogs, instructors] = await Promise.all([
    Course.find({ published: true })
      .select("_id language updatedAt")
      .lean(),

    Blog.find({
      published: true,
      slug: { $type: "string", $ne: "" },
    })
      .select("slug")
      .lean(),

    User.find({
      role: "instructor",
      clerkId: { $type: "string", $ne: "" },
    })
      .select("clerkId")
      .lean(),
  ]);

  const coursePages: MetadataRoute.Sitemap = courses.map(
    (course) => ({
      url: SITE_URL + coursePath(course._id.toString(), course.language),
      lastModified: course.updatedAt,
    })
  );

  const blogPages: MetadataRoute.Sitemap = blogs.map(
    (blog) => ({
      url: SITE_URL + blogPath(blog.slug),
    })
  );

  const instructorPages: MetadataRoute.Sitemap = instructors.map(
    (instructor) => ({
      url: SITE_URL + instructorPath(instructor.clerkId),
    })
  );

  const pages = [
    ...staticPages,
    ...coursePages,
    ...blogPages,
    ...instructorPages,
  ];

  return Array.from(
    new Map(pages.map((page) => [page.url, page])).values()
  );
}
