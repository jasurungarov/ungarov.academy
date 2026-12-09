import "server-only";
import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/mongoose";
import User from "@/database/user.model";
import Course from "@/database/course.model";
import Blog from "@/database/blog.model";
import Section from "@/database/section.model";
import Lesson from "@/database/lesson.model";
import Purchase from "@/database/purchase.model";

export async function requireActor(expectedClerkId?: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (expectedClerkId !== undefined && expectedClerkId !== userId) throw new Error("Forbidden");
  await connectToDatabase();
  const actor = await User.findOne({ clerkId: userId }).select("clerkId role isAdmin customerId email fullName");
  if (!actor) throw new Error("Account profile not found");
  return actor;
}

export async function requireAdmin() {
  const actor = await requireActor();
  if (actor.isAdmin !== true) throw new Error("Forbidden");
  return actor;
}

export async function requireInstructor(expectedClerkId?: string) {
  const actor = await requireActor(expectedClerkId);
  if (actor.role !== "instructor" && actor.isAdmin !== true) throw new Error("Forbidden");
  return actor;
}

export async function requireCourseManager(courseId: string | String) {
  const actor = await requireInstructor();
  const course = await Course.findById(String(courseId)).select("instructor published");
  if (!course || (actor.isAdmin !== true && String(course.instructor) !== String(actor._id))) {
    throw new Error("Forbidden");
  }
  return course;
}

export async function requireBlogManager(blogId: string) {
  const actor = await requireInstructor();
  const blog = await Blog.findById(blogId).select("author");
  if (!blog || (actor.isAdmin !== true && String(blog.author) !== String(actor._id))) {
    throw new Error("Forbidden");
  }
  return blog;
}

export async function requireSectionManager(sectionId: string) {
  const section = await Section.findById(sectionId).select("course");
  if (!section) throw new Error("Not found");
  await requireCourseManager(String(section.course));
  return section;
}

export async function requireLessonManager(lessonId: string) {
  const lesson = await Lesson.findById(lessonId).select("section");
  if (!lesson) throw new Error("Not found");
  await requireSectionManager(String(lesson.section));
  return lesson;
}

export async function requireCourseAccess(courseId: string, expectedClerkId?: string) {
  const actor = await requireActor(expectedClerkId);
  const course = await Course.findById(courseId).select("instructor published");
  if (!course) throw new Error("Not found");
  if (actor.isAdmin === true || (actor.role === "instructor" && String(course.instructor) === String(actor._id))) return actor;
  const purchase = await Purchase.exists({ user: actor._id, course: courseId });
  if (!purchase) throw new Error("Forbidden");
  return actor;
}

export async function requireLessonAccess(lessonId: string, expectedClerkId?: string, expectedCourseId?: string) {
  await connectToDatabase();
  const lesson = await Lesson.findById(lessonId).select("section");
  if (!lesson) throw new Error("Not found");
  const section = await Section.findById(lesson.section).select("course");
  if (!section || (expectedCourseId && String(section.course) !== expectedCourseId)) throw new Error("Not found");
  return requireCourseAccess(String(section.course), expectedClerkId);
}

export function allowedFields(data: object, keys: string[]): Record<string, unknown> {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid input");
  return Object.fromEntries(Object.entries(data).filter(([key]) => keys.includes(key)));
}
