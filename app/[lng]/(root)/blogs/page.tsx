import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import { translation } from "@/i18n/server";
import { parsePage, queryText } from "@/lib/seo-paths";
import { notFound } from "next/navigation";
import { getBlogs } from "@/actions/blog.action";
import { SearchParamsProps } from "@/app.types";
import TopBar from "@/components/shared/top-bar";
import { createSeoMetadata, getListingPath } from "@/lib/seo";
import { Metadata } from "next";
import BlogsExplorer from "./_components/blogs-explorer";

async function generateMetadataResolved({
  params,
  searchParams,
}: {
  params: { lng: string };
  searchParams: Record<string, string | undefined>;
}): Promise<Metadata> {
  if (parsePage(searchParams.page) === null) return { robots: { index: false, follow: false } };
  return createSeoMetadata(
    params.lng,
    "seoBlogsTitle",
    "blogsDescription",
    getListingPath("/blogs", searchParams, ["page", "category", "q"]),
    !(queryText(searchParams.category) || queryText(searchParams.q)),
  );
}

async function Page({ params, searchParams }: SearchParamsProps & { params: { lng: string } }) {
  const { t } = await translation(params.lng);
  const page = parsePage(searchParams.page);
  if (page === null) notFound();
  const category = queryText(searchParams.category);
  const searchQuery = queryText(searchParams.q);

  const resultJSON = await getBlogs({
    page,
    category,
    searchQuery,
    pageSize: 6,
  });
  const result = JSON.parse(JSON.stringify(resultJSON));
  if (page > 1 && result.blogs.length === 0) notFound();

  const showFeatured = page === 1 && !category && !searchQuery;

  return (
    <>
      <TopBar label="blogs" description="blogsDescription" translated={{ label: t("seoBlogsTitle"), description: t("blogsDescription"), home: t("home") }} />

      <div className="mt-8">
        <BlogsExplorer
          result={result}
          showFeatured={showFeatured}
          page={page}
        />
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
