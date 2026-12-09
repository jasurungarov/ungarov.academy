"use server";

import { requireActor, requireAdmin, requireInstructor, requireCourseManager, requireCourseAccess, allowedFields } from "@/lib/authorization";

import { ICourse, ILesson } from "@/app.types";
import stripe from "@/lib/stripe";
import Notification from "@/database/notification.model";
import Course from "@/database/course.model";
import Lesson from "@/database/lesson.model";
import Purchase from "@/database/purchase.model";
import Review from "@/database/review.model";
import Section from "@/database/section.model";
import UserProgress from "@/database/user-progress.model";
import User from "@/database/user.model";
import { escapeSearchRegex } from "@/lib/seo-paths";
import { connectToDatabase } from "@/lib/mongoose";
import { calculateTotalDuration } from "@/lib/utils";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { cache } from "react";
import {
  GetAllCoursesParams,
  GetCourseParams,
  GetPaginationParams,
  ICreateCourse,
} from "./types";

export const createCourse = async (data: ICreateCourse, clerkId: string) => {
  try {
    await connectToDatabase();
    const user = await requireInstructor(clerkId);
    await Course.create({ ...allowedFields(data, ["title", "description", "learning", "requirements", "level", "category", "language", "oldPrice", "currentPrice", "previewImage", "slug", "tags"]), instructor: user._id });
    revalidatePath("/en/instructor/my-courses");
  } catch (error) {
    throw new Error("Something went wrong while creating the course.");
  }
};

export const getCourses = async (params: GetCourseParams) => {
  try {
    await connectToDatabase();
    const { clerkId, page = 1, pageSize = 3, publishedOnly = false } = params;
    if (!publishedOnly) await requireInstructor(clerkId);
    const skipAmout = (page - 1) * pageSize;
    const user = await User.findOne({ clerkId });
    if (!user) return { courses: [], isNext: false, totalCourses: 0, totalEarnings: 0, totalStudents: 0 };
    const { _id } = user;
    const query = { instructor: _id, ...(publishedOnly ? { published: true } : {}) };
    if (publishedOnly) {
      if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 50) {
        throw new Error("Invalid pagination");
      }
      const [courses, totalCourses, studentCounts] = await Promise.all([
        Course.find(query)
          .select("previewImage title slug oldPrice currentPrice instructor language")
          .sort({ createdAt: -1, _id: -1 })
          .skip(skipAmout)
          .limit(pageSize)
          .populate({ path: "instructor", select: "fullName picture clerkId", model: User }),
        Course.countDocuments(query),
        Course.aggregate<{ total: number }>([
          { $match: query },
          { $group: { _id: null, total: { $sum: { $size: { $ifNull: ["$purchases", []] } } } } },
        ]),
      ]);
      return { courses, totalCourses, isNext: totalCourses > skipAmout + courses.length, totalStudents: studentCounts[0]?.total ?? 0, totalEarnings: 0 };
    }
    const courses = await Course.find(query)
      .skip(skipAmout)
      .limit(pageSize)
      .populate({
        path: "instructor",
        select: "fullName picture clerkId",
        model: User,
      });

    const totalCourses = await Course.countDocuments(query);
    const isNext = totalCourses > skipAmout + courses.length;

    const allCourses = await Course.find(query)
      .select("purchases currentPrice")
      .populate({
        path: "purchases",
        model: Purchase,
        select: "course",
        populate: {
          path: "course",
          model: Course,
          select: "currentPrice",
        },
      });

    const totalStudents = allCourses
      .map((c) => c.purchases.length)
      .reduce((a, b) => a + b, 0);

    const totalEarnings = allCourses
      .map((c) => c.purchases)
      .flat()
      .map((p) => p?.course?.currentPrice || 0)
      .reduce((a, b) => a + b, 0);

    return { courses, isNext, totalCourses, totalEarnings, totalStudents };
  } catch (error) {
    throw new Error("Something went wrong while getting the courses.");
  }
};

export const getCourseById = async (id: String) => {
  try {
    await connectToDatabase();
    await requireCourseManager(id);
    const course = await Course.findById(id).select("+telegramInviteLink");
    return course as ICourse;
  } catch (error) {
    throw new Error("Something went wrong while getting course.");
  }
};

export const updateCourse = async (
  id: String,
  updateData: Partial<ICourse>,
  path: string,
) => {
  try {
    await connectToDatabase();
    await requireCourseManager(id);
    await Course.findByIdAndUpdate(id, { $set: allowedFields(updateData, ["title", "description", "learning", "requirements", "level", "category", "language", "oldPrice", "currentPrice", "previewImage", "slug", "tags", "published", "telegramInviteLink"]) }, { runValidators: true });
    revalidatePath(path);
  } catch (error) {
    throw new Error("Something went wrong while updating course.");
  }
};

export const deleteCourse = async (id: String, path: string) => {
  try {
    await connectToDatabase();
    await requireCourseManager(id);
    await Course.findByIdAndDelete(id);
    revalidatePath(path);
  } catch (error) {
    throw new Error("Something went wrong while deleting course.");
  }
};

export const getFeaturedCourses = cache(async () => {
  try {
    await connectToDatabase();
    const courses = await Course.find({ published: true })
      .limit(6)
      .sort({ createdAt: -1 })
      .select("previewImage title slug oldPrice currentPrice instructor language")
      .populate({
        path: "instructor",
        select: "fullName picture clerkId",
        model: User,
      });

    return courses;
  } catch (error) {
    throw new Error("Something went wrong while getting featured courses!");
  }
});

export const getDetailedCourse = cache(async (id: string) => {
  try {
    await connectToDatabase();

    const course = await Course.findOne({ _id: id, published: true })
      .select(
        "title description instructor previewImage oldPrice currentPrice learning requirements tags updatedAt level category language",
      )
      .populate({
        path: "instructor",
        select: "fullName picture clerkId",
        model: User,
      });

    if (!course) return null;

    const [sections, reviews, purchasedStudents] = await Promise.all([
      Section.find({ course: id }).select("lessons").populate({
        path: "lessons",
        model: Lesson,
        select: "duration",
      }),
      Review.find({ course: id, isFlag: false }).select("rating"),
      Purchase.countDocuments({ course: id }),
    ]);
    const totalLessons: ILesson[] = sections
      .map((section) => section.lessons)
      .flat()
      .filter((lesson: ILesson) => !!lesson?.duration);

    const rating = reviews.reduce((total, review) => total + review.rating, 0);

    const calcRating = (rating / reviews.length).toFixed(1);

    const data = {
      ...course._doc,
      totalLessons: totalLessons.length,
      totalSections: sections.length,
      totalDuration: calculateTotalDuration(totalLessons),
      rating: calcRating === "NaN" ? 0 : calcRating,
      reviewCount: reviews.length,
      purchasedStudents,
    };

    return data;
  } catch (error) {
    throw new Error("Something went wrong while getting detailed course!");
  }
});

export const getAllCourses = async (params: GetAllCoursesParams) => {
  try {
    await connectToDatabase();

    const { searchQuery, filter, page = 1, pageSize = 6 } = params;
    const skipAmout = (page - 1) * pageSize;

    const query: Record<string, any> = {
      published: true,
    };

    if (searchQuery) {
      query.$or = [{ title: { $regex: new RegExp(escapeSearchRegex(searchQuery), "i") } }];
    }

    let sortOptions = {};

    switch (filter) {
      case "newest":
        sortOptions = { createdAt: -1 };
        break;
      case "popular":
        sortOptions = { students: -1 };
        break;
      case "lowest-price":
        sortOptions = { currentPrice: 1 };
        break;
      case "highest-price":
        sortOptions = { currentPrice: -1 };
        break;
      // eslint-disable-next-line default-case-last
      default:
        sortOptions = { createdAt: -1 };
        break;
      case "english":
        query.language = "english";
        break;
      case "uzbek":
        query.language = "uzbek";
        break;
      case "russian":
        query.language = "russian";
        break;
      case "kyrgyz":
        query.language = "kyrgyz";
        break;
      case "turkish":
        query.language = "turkish";
        break;
      case "beginner":
        query.level = "beginner";
        break;
      case "intermediate":
        query.level = "intermediate";
        break;
      case "advanced":
        query.level = "advanced";
        break;
    }

    const courses = await Course.find(query)
      .select(
        "previewImage title slug _id oldPrice currentPrice instructor language",
      )
      .populate({
        path: "instructor",
        select: "fullName picture clerkId",
        model: User,
      })
      .skip(skipAmout)
      .limit(pageSize)
      .sort({ ...sortOptions, _id: -1 });

    const totalCourses = await Course.countDocuments(query);
    const isNext = totalCourses > skipAmout + courses.length;

    return { courses, isNext, totalCourses };
  } catch (error) {
    throw new Error("Something went wrong while getting all courses!");
  }
};

export const purchaseCourse = async (course: string, clerkId: string, paymentIntentId: string) => {
  const actor = await requireActor(clerkId);
  if (typeof course !== "string" || !/^[a-f0-9]{24}$/i.test(course) || typeof paymentIntentId !== "string") throw new Error("Invalid purchase");
  const courseId = course.toLowerCase();
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  const customerId = typeof intent.customer === "string" ? intent.customer : intent.customer?.id;
  if (!actor.customerId || customerId !== actor.customerId || intent.status !== "succeeded" ||
      intent.currency !== "usd" || intent.amount_received < intent.amount || intent.metadata.orderVersion !== "2" ||
      !intent.metadata.courseIds?.split(",").includes(courseId)) throw new Error("Payment not verified");

  const session = await Course.db.startSession();
  try {
    await session.withTransaction(async () => {
      const item = await Course.findById(courseId).select("instructor").session(session);
      if (!item) throw new Error("Course not found");
      const existing = await Purchase.findOne({ user: actor._id, course: courseId }).session(session);
      if (existing) return;
      const [purchase] = await Purchase.create([{ user: actor._id, course: courseId }], { session });
      await Course.findByIdAndUpdate(courseId, { $addToSet: { purchases: purchase._id } }, { session });
      const instructor = await User.findById(item.instructor).select("clerkId").session(session);
      await Notification.create([
        { user: actor.clerkId, message: "messageCoursePurchased" },
        ...(instructor ? [{ user: instructor.clerkId, message: "messageCourseSold" }] : []),
      ], { session });
    });
  } finally {
    await session.endSession();
  }
  return { status: 200 };
};

export const getDashboardCourse = async (clerkId: string, courseId: string) => {
  try {
    await connectToDatabase();
    await requireCourseAccess(courseId, clerkId);
    const course = await Course.findById(courseId).select("title");
    const sections = await Section.find({ course: courseId })
      .select("title")
      .sort({ position: 1 })
      .populate({
        path: "lessons",
        model: Lesson,
        select: "title userProgress",
        options: { sort: { position: 1 } },
        populate: {
          path: "userProgress",
          match: { userId: clerkId },
          model: UserProgress,
          select: "lessonId",
        },
      });

    const lessons = sections.map((section) => section.lessons).flat();
    const lessonIds = lessons.map((lesson) => lesson._id);

    const validCompletedLessons = await UserProgress.find({
      userId: clerkId,
      lessonId: { $in: lessonIds },
      isCompleted: true,
    });

    const progressPercentage =
      (validCompletedLessons.length / lessons.length) * 100;

    return { course, sections, progressPercentage };
  } catch (error) {
    throw new Error("Something went wrong while getting dashboard course!");
  }
};

export const addFavouriteCourse = async (courseId: string, clerkId: string) => {
  try {
    await connectToDatabase();
    await requireActor(clerkId);
    const isFavourite = await User.findOne({
      clerkId,
      favouriteCourses: courseId,
    });
    if (isFavourite) {
      throw new Error("Course is already in favourites");
    }

    const user = await User.findOne({ clerkId });
    await User.findByIdAndUpdate(user._id, {
      $push: { favouriteCourses: courseId },
    });
  } catch (error) {
    throw new Error("Something went wrong while adding favourite course!");
  }
};

export const addArchiveCourse = async (courseId: string, clerkId: string) => {
  try {
    await connectToDatabase();
    await requireActor(clerkId);
    const isArchive = await User.findOne({ clerkId, archiveCourses: courseId });
    if (isArchive) {
      throw new Error("Course is already in archive");
    }

    const user = await User.findOne({ clerkId });
    await User.findByIdAndUpdate(user._id, {
      $push: { archiveCourses: courseId },
    });
  } catch (error) {
    throw new Error("Something went wrong while adding archive course!");
  }
};

export const getIsPurchase = async (clerkId: string, courseId: string) => {
  try {
    await connectToDatabase();
    const session = await auth();
    if (!session.userId || session.userId !== clerkId) return false;
    const user = await User.findOne({ clerkId });
    if (!user) return false;
    const isPurchased = await Purchase.findOne({
      user: user._id,
      course: courseId,
    });

    return !!isPurchased;
  } catch (error) {
    throw new Error("Something went wrong while getting purchased courses!");
  }
};

export const addWishlistCourse = async (courseId: string, clerkId: string) => {
  try {
    await connectToDatabase();
    await requireActor(clerkId);
    const isWhishlist = await User.findOne({
      clerkId,
      wishlistCourses: courseId,
    });

    if (isWhishlist) {
      throw new Error("Course already added to archive");
    }

    const user = await User.findOne({ clerkId });

    await User.findByIdAndUpdate(user._id, {
      $push: { wishlistCourses: courseId },
    });
  } catch (error) {
    throw new Error("Something went wrong while adding whishlist!");
  }
};

export const getProgressCourse = async (clerkId: string, courseId: string) => {
  try {
    await connectToDatabase();
    await requireActor(clerkId);

    const sections = await Section.find({ course: courseId }).populate({
      path: "lessons",
      model: Lesson,
      options: { sort: { order: 1 } },
    });

    const lessons = sections.map((section) => section.lessons).flat();
    const lessonIds = lessons.map((lesson) => lesson._id);

    const validCompletedLessons = await UserProgress.find({
      userId: clerkId,
      lessonId: { $in: lessonIds },
      isCompleted: true,
    });

    const progressPercentage =
      (validCompletedLessons.length / lessons.length) * 100;

    return progressPercentage;
  } catch (error) {
    return 0;
  }
};

export const getStudentCourse = async (clerkId: string) => {
  try {
    await connectToDatabase();
    await requireActor(clerkId);
    const user = await User.findOne({ clerkId }).select("_id");

    const purchasedCourses = await Purchase.find({ user: user._id }).populate({
      path: "course",
      model: Course,
      select: "title price _id previewImage slug category currentPrice",
    });

    const courses = purchasedCourses.filter((el) => el.course !== null);

    const allCourses = [];

    for (const item of courses) {
      const progress = await getProgressCourse(clerkId, item.course._id);
      allCourses.push({ ...item._doc, progress });
    }

    const expenses = allCourses
      .map((c) => c.course.currentPrice)
      .reduce((a, b) => a + b, 0);

    return { allCourses, expenses };
  } catch (error) {
    throw new Error("Something went wrong while getting student courses!");
  }
};

export const getWishlist = async (clerkId: string) => {
  try {
    await connectToDatabase();
    await requireActor(clerkId);
    const user = await User.findOne({ clerkId }).select("wishlistCourses");

    const wishlistCourses = await Course.find({
      _id: { $in: user.wishlistCourses },
    })
      .select("previewImage title slug oldPrice currentPrice instructor")
      .populate({
        path: "instructor",
        select: "fullName picture clerkId",
        model: User,
      });

    return wishlistCourses;
  } catch (error) {
    throw new Error("Something went wrong while getting whishlist!");
  }
};

export const getAdminCourses = async (params: GetPaginationParams) => {
  try {
    await connectToDatabase();
    await requireAdmin();
    const { page = 1, pageSize = 3 } = params;

    const skipAmount = (page - 1) * pageSize;

    const courses = await Course.find()
      .skip(skipAmount)
      .limit(pageSize)
      .sort({ createdAt: -1 })
      .populate("instructor previewImage title")
      .populate({
        path: "instructor",
        select: "fullName picture clerkId",
        model: User,
      });
    const totalCourses = await Course.countDocuments();
    const isNext = totalCourses > skipAmount + courses.length;

    return { courses, isNext, totalCourses };
  } catch (error) {
    throw new Error("Something went wrong while getting admin courses!");
  }
};

// Bu ham vaqtinchalik telegramga yonaltrib turishlik uchungina #telegram
export const joinFreeCourse = async (courseId: string) => {
  const { userId } = await auth();

  await connectToDatabase();

  const course = await Course.findOne({
    _id: courseId,
    published: true,
  }).select("+telegramInviteLink currentPrice");

  if (!course) throw new Error("Not found");
  if (Number(course.currentPrice) !== 0) throw new Error("Course is not free");
  if (!course.telegramInviteLink) throw new Error("Group link is not set");

  // Kirgan foydalanuvchi bo'lsa, kursga yozib qo'yamiz (ixtiyoriy)
  if (userId) {
    const user = await User.findOne({ clerkId: userId }).select("_id");
    if (user) {
      const exists = await Purchase.exists({
        user: user._id,
        course: course._id,
      });
      if (!exists) {
        const purchase = await Purchase.create({
          user: user._id,
          course: course._id,
        });
        await Course.findByIdAndUpdate(course._id, {
          $addToSet: { purchases: purchase._id },
        });
      }
    }
  }

  return { link: course.telegramInviteLink as string };
};
