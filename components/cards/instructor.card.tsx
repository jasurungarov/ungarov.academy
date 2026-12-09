import { instructorPath } from "@/lib/seo-paths";
import type { PublicInstructor } from "@/app.types";
import Link from "next/link";
import CustomImage from '../shared/custom-image'

interface Props {
  instructor: PublicInstructor;
}
function InstructorCard({ instructor }: Props) {
  return (
    <Link href={instructorPath(instructor.clerkId)}>
      <div className="flex flex-col space-y-1">
        <div className="relative h-72 w-full">
          <CustomImage
            src={instructor.picture}
            alt={instructor.fullName}
            className="rounded-md"
          />
        </div>
        <h2 className="font-space-grotesk text-xl font-bold sm:text-2xl">
          {instructor.fullName}
        </h2>
       <div className='text-xs font-medium text-muted-foreground sm:text-sm'>
					{instructor.job}
				</div>
      </div>
    </Link>
  );
}

export default InstructorCard;
