import { IUser } from '@/app.types'

export interface ICreateCourse {
  title: String,
  description: String,
  learning: String,
  requirements: String,
  level: String,
  category: String,
  language: String,
  oldPrice: Number,
  currentPrice: Number,
  previewImage: String,
}

export interface ICreateUser {
  clerkId: String,
  email: String,
  fullName: String,
  picture: String,
}

export interface IUpdateUser {
	clerkId: string
	path?: string
	updatedData: Partial<IUser>
}

export interface IUpdateSection {
  lists: {
    _id: string,
    position: number,
  }[],
  path: string,
}

export interface ILessonFields {
  title: string
  content: string
  videoUrl: string
  hours: string
  minutes: string
  seconds: string
  free: boolean
}

export interface ICreateLesson {
  lesson: ILessonFields
  section: string
  path: string
}

export interface IUpdatePosition {
	lists: { _id: string; position: number }[]
	path: string
}

export interface GetCourseParams {
  publishedOnly?: boolean
  clerkId: string
  page?: number
  pageSize?: number
}

export interface GetAllCoursesParams {
  page?: number
  pageSize?: number
  searchQuery?: string
  filter?: string
}

export interface GetReviewParams {
  clerkId: string
  page?: number      
  pageSize?: number      
}

export interface GetPaginationParams {
	page?: number
	pageSize?: number
}

export interface ICreateBlog {
  title: String,
  slug: String,
  description: String,
  content: String,
  category: String,
  tag: String,
  coverImage: String,
}
 
export interface GetInstructorBlogsParams {
  clerkId: string
  page?: number
  pageSize?: number
}
 
export interface GetAllBlogsParams {
  page?: number
  pageSize?: number
  searchQuery?: string
  category?: string
}