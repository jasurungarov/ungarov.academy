"use client";

import { ICourse, IReview, ISection } from "@/app.types";
import ReviewCard from "@/components/cards/review.card";
import NoResult from "@/components/shared/no-result";
import { Accordion } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import useTranslate from "@/hooks/use-translate";
import {
  BadgeCheck,
  CalendarRange,
  Dot,
  ListOrdered,
  MonitorPlay,
  Star,
} from "lucide-react";
import AllReviews from "./all-reviews";
import SectionList from "./section-list";

function Overview({ course, sections, reviews }: { course: ICourse; sections: ISection[]; reviews: IReview[] }) {
  const t = useTranslate();

  return (
    <>
      <div className="mt-6 rounded-md bg-gradient-to-t from-background to-secondary p-4 lg:p-6">
        <h2 className="font-space-grotesk text-3xl font-bold">
          {t("whatYouWillLearn")}
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {(course.learning || "").split(", ").filter(Boolean).map((item) => (
            <div className={"flex gap-2"} key={item}>
              <BadgeCheck className="size-5 text-blue-500" />
              <p className="flex-1">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 rounded-md bg-gradient-to-b from-background to-secondary p-4 lg:p-6">
        <h2 className="font-space-grotesk text-3xl font-bold">
          {t("courseContent")}
        </h2>

        <div className="mt-2 flex flex-row gap-8 sm:flex-wrap">
          <div className="flex flex-col">
            <ListOrdered className="size-8 sm:size-10" />
            <p className="font-space-grotesk text-sm font-bold sm:text-xl">
              {t("numberOfModules")}
            </p>
            <div className="text-xl font-medium sm:text-2xl">
              {course.totalSections}
            </div>
          </div>

          <div className="flex flex-col">
            <MonitorPlay className="size-8 sm:size-10" />
            <p className="font-space-grotesk text-sm font-bold sm:text-xl">
              {t("numberOfLessons")}
            </p>
            <div className="text-xl font-medium sm:text-2xl">
              {course.totalLessons}
            </div>
          </div>

          <div className="flex flex-col ">
            <CalendarRange className="size-8 sm:size-10" />
            <p className="font-space-grotesk text-sm font-bold sm:text-xl">
              {t("courseDuration")}
            </p>
            <div className="text-xl font-medium sm:text-2xl">
              {course.totalDuration.split(".")[0]} {t("hours")}{" "}
              {course.totalDuration.split(".")[1]} {t("minutes")}
            </div>
          </div>
        </div>

        <Separator className="my-3" />
        <Accordion type="single" collapsible>
          {sections.map((section) => (
            <SectionList key={section._id} {...section} />
          ))}
        </Accordion>
      </div>

      <div className="mt-8 rounded-md bg-secondary p-4 lg:p-6">
        <h2 className="font-space-grotesk text-3xl font-bold">
          {t("requirements")}
        </h2>

        <div className="mt-2">
          {(course.requirements || "").split(", ").filter(Boolean).map((i) => (
            <div className="mt-1 flex items-center" key={i}>
              <Dot />
              <p className="flex-1 text-slate-400">{i}</p>
            </div>
          ))}
        </div>
      </div>

      {reviews.length ? (
        <div className="mt-8 flex flex-col pb-20">
          <div className="mt-6 flex items-center gap-1 font-space-grotesk text-xl">
            <Star className="fill-[#DD6B20] text-[#DD6B20]" />
            <div className="font-medium">
              {t("reviewCourse")}:{" "}
              <span className="font-bold">{course.rating}</span>
            </div>
            <Dot />
            <div className="font-medium">
              <span className="font-bold">{course.reviewCount}</span>
              {t("review")}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2 lg:grid-cols-2">
            {reviews.map((review) => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>

          {course.reviewCount > 6 && <AllReviews {...course} />}
        </div>
      ) : (
        <NoResult
          title={t("noReviews")}
          description={t("noReviewsDescription")}
        />
      )}
    </>
  );
}

export default Overview;
