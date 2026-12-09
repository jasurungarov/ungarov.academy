'use server'

import { requireActor } from "@/lib/authorization"
import User from '@/database/user.model'
import { connectToDatabase } from '@/lib/mongoose'
import stripe from '@/lib/stripe'
import { revalidatePath } from 'next/cache'

export const createCustomer = async (userId: string) => {
	try {
		await connectToDatabase()
		const actor = await requireActor()
		if (String(actor._id) !== String(userId)) throw new Error('Forbidden')
		const user = await User.findById(userId).select('email fullName customerId')
		if (user.customerId) return await stripe.customers.retrieve(user.customerId)
		const { email, fullName } = user

		const customer = await stripe.customers.create({
			email,
			name: fullName,
      // shu yer o'zgardi
			metadata: { userId: userId.toString() },
		})

		await User.findByIdAndUpdate(userId, { customerId: customer.id })

		return customer
	} catch (error) {
		throw new Error("Couldn't create customer")
	}
}

export const getCustomer = async (clerkId: string) => {
	try {
		await connectToDatabase()
		const user = await requireActor(clerkId)
		const { _id, customerId } = user

		if (!customerId) return await createCustomer(_id)

		return await stripe.customers.retrieve(customerId)
	} catch (error) {
		throw new Error("Couldn't get customer details")
	}
}

export const atachPayment = async (
	paymentMethod: string,
	customer: string,
	path?: string
) => {	try {
	const actor = await requireActor()
		if (!actor.customerId || actor.customerId !== customer) throw new Error('Forbidden')
		const method = await stripe.paymentMethods.retrieve(paymentMethod)
		const owner = typeof method.customer === 'string' ? method.customer : method.customer?.id
		if (owner && owner !== customer) throw new Error('Forbidden')
		const result = owner === customer ? method : await stripe.paymentMethods.attach(paymentMethod, { customer })
		if (path) revalidatePath(path)
		return result
	} catch (error) {
		const result = error as Error
		throw new Error(result.message)
	}
}

export const detachPaymentMethod = async (
	paymentMethod: string,
	path: string
) => {
	try {
		const actor = await requireActor()
		const method = await stripe.paymentMethods.retrieve(paymentMethod)
		const owner = typeof method.customer === 'string' ? method.customer : method.customer?.id
		if (!actor.customerId || owner !== actor.customerId) throw new Error('Forbidden')
		await stripe.paymentMethods.detach(paymentMethod)
		revalidatePath(path)
	} catch (error) {
		const result = error as Error
		throw new Error(result.message)
	}
}

export const getCustomerCards = async (clerkId: string) => {
	try {
		await connectToDatabase()
		const actor = await requireActor(clerkId)
		// A read-only dashboard must not create Stripe customers.
		if (!actor.customerId) return []

		const paymentMethods = await stripe.paymentMethods.list({
			customer: actor.customerId,
			type: 'card',
			limit: 10,
		})

		return paymentMethods.data
	} catch (error) {
		const result = error as Error
		throw new Error(result.message)
	}
}

export const getPaymentIntents = async (clerkId: string) => {
	try {
		const customer = await getCustomer(clerkId)

		const payments = await stripe.paymentIntents.list({
			customer: customer.id,
			limit: 100,
			expand: ['data.payment_method'],
		})

		return payments.data
	} catch (error) {
		const result = error as Error
		throw new Error(result.message)
	}
}