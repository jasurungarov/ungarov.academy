import { Button } from "@/components/ui/button";
import { formUrlQuery, removeKeysFormQuery } from "@/lib/utils";
import { debounce } from "lodash";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChangeEvent } from "react";

function GlobalSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value.toLowerCase();
    const isCoursePage = pathname.split("/").includes("courses");
    const query = new URLSearchParams(isCoursePage ? searchParams.toString() : "");
    query.delete("page");

    if (text && text.length > 2) {
      const newUrl = formUrlQuery({
        params: query.toString(),
        key: "q",
        value: text,
        toCourses: !isCoursePage,
      });
      router.push(newUrl);
    } else {
      const newUrl = removeKeysFormQuery({
        params: searchParams.toString(),
        keysToRemove: ["q", "page"],
      });
      router.push(newUrl);
    }
  };

  const debounceSearch = debounce(handleSearch, 100);

  return (
    <div className="search-box">
      <Button
        size={"icon"}
        variant={"ghost"}
        className="btn-search"
        aria-label="search-btn">
        <Search size={20} />
      </Button>
      <input
        type="text"
        className="input-search"
        placeholder="Type to Search..."
        onChange={debounceSearch}
      />
    </div>
  );
}

export default GlobalSearch;
