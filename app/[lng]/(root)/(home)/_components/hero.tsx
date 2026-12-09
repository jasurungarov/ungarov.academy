"use client";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { companies } from "@/constants";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";
import Link from "next/link";

interface Props {
  lng: string;
  title: string;
  titleSpan: string;
  description: string;
  findCourses: string;
  blogs: string;
  imageAlt: string;
}
function Hero({ lng, title, titleSpan, description, findCourses, blogs, imageAlt }: Props) {

  return (
    <>
      <div className="mx-auto grid min-h-[75vh] max-w-6xl grid-cols-2 gap-8 px-4 max-md:grid-cols-1 max-md:pt-32">
        <div className="flex flex-col space-y-4 self-center">
          <h1 className="font-space-grotesk text-4xl font-bold sm:text-5xl">
            {title}{" "}
            <span className="text-primary">{titleSpan}</span>
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">{description}</p>
          <div className="flex gap-2 sm:gap-4">
            <Link href={`/${lng}/courses`}>
              <Button variant={"outline"} size={"lg"} rounded={"full"} className="glass font-bold max-sm:h-9 max-sm:px-4 max-sm:text-sm">
                {findCourses}
              </Button>
            </Link>
            <Link href={`/${lng}/blogs`}>
              <Button size={"lg"} rounded={"full"} className="font-bold max-sm:h-9 max-sm:px-4 max-sm:text-sm">
                {blogs}
              </Button>
            </Link>
          </div>
        </div>

        <Image
          src={"/assets/hero.png"}
          alt={imageAlt}
          width={520}
          height={520}
          sizes="(max-width: 767px) 100vw, (max-width: 1152px) 50vw, 520px"
          priority
          className="h-auto w-full self-end object-cover"      
        />
      </div>

      <div className="glass w-full">
        <Carousel
          opts={{ align: "start", loop: true }}
          className="container mx-auto w-full max-w-6xl"
          plugins={[Autoplay({ delay: 2000 })]}>
          <CarouselContent>
            {companies.map((Icon, idx) => (
              <CarouselItem
                key={idx}
                className="basis-1/4 md:basis-1/4 lg:basis-1/6">
                <Icon className="h-16 w-full text-muted-foreground sm:h-24" />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </>
  );
}

export default Hero;
