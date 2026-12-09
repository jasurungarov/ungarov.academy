import ComingSoon from "@/components/shared/coming-soon";
import { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Ungarov Academy | Iqro Arabia",
  description:
    "Iqro Arabia — Makkada ta'lim xizmatlari sahifasi tayyorlanmoqda. Tez orada arab tili va diniy ta'lim kurslarimiz shu yerda joylashadi.",
};

function Page() {
  return (
    <ComingSoon
      title="agencyComingSoonTitle"
      description="agencyComingSoonDescription"
    />
  );
}

export default Page;