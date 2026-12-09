'use server'

import { requireCourseManager, requireSectionManager } from "@/lib/authorization";

import Course from "@/database/course.model"
import Section from '@/database/section.model'
import { connectToDatabase } from '@/lib/mongoose'
import { IUpdateSection } from './types'
import { revalidatePath } from 'next/cache'
import Lesson from '@/database/lesson.model'

export const getSections = async (course: string) => {
	try {
		await connectToDatabase()
		await requireCourseManager(course)
		return await Section.find({ course }).sort({ position: 1 })
	} catch (error) {
		throw new Error('Something went wrong!')
	}
}

export const createSection = async (
	course: string,
	title: string,
	path: string
) => {
	try {
		await connectToDatabase()
		await requireCourseManager(course)
		const sections = await Section.find({ course })
		const position = sections.length + 1
		await Section.create({ course, title, position })
		revalidatePath(path)
	} catch (error) {
		throw new Error('Something went wrong!')
	}
}

export const updateSection = async (params: IUpdateSection) => {
	try {
		await connectToDatabase()
		const { lists, path } = params
		await Promise.all(lists.map(item => requireSectionManager(item._id)))
		for (const item of lists) {
			await Section.findByIdAndUpdate(item._id, { position: item.position })
		}
		revalidatePath(path)
	} catch (error) {
		throw new Error('Something went wrong!')
	}
}

export const getSectionById = async (id: string) => {
	try {
		await connectToDatabase()
		await requireSectionManager(id)
		return await Section.findById(id)
	} catch (error) {
		throw new Error('Something went wrong!')
	}
}

export const deleteSection = async (id: string, path: string) => {
	try {
		await connectToDatabase()
		await requireSectionManager(id)
		await Section.findByIdAndDelete(id)
		await Lesson.deleteMany({ section: id })
		revalidatePath(path)
	} catch (error) {
		throw new Error('Something went wrong!')
	}
}

export const updateSectionTitle = async (
	id: string,
	title: string,
	path: string
) => {
	try {
		await connectToDatabase()
		await requireSectionManager(id)
		await Section.findByIdAndUpdate(id, { title })
		revalidatePath(path)
	} catch (error) {
		throw new Error('Something went wrong!')
	}
}

export const getCoursesSections = async (id: string) => {
	try {
		await connectToDatabase()
		if (!(await Course.exists({ _id: id, published: true }))) return []

		const sections = await Section.find({ course: id })
		.sort({ position: 1 })
		.populate({
			path: 'lessons',
			model: Lesson,
			select: "title position duration free",
		})

		return JSON.parse(JSON.stringify(sections))
	} catch (error) {
		throw new Error('Something went wrong!')
	}
}