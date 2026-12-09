'use server'

import { requireActor, requireAdmin } from '@/lib/authorization'
import Course from '@/database/course.model'
import Purchase from '@/database/purchase.model'
import stripe from '@/lib/stripe'
import { atachPayment, getCustomer } from './customer.action'
import { generateNumericId } from '@/lib/utils'

export const payment = async (
  clerkId: string,
  paymentMethod: string,
  courseIds: string[],
  couponCode?: string
) => {
  const actor = await requireActor(clerkId)
  if (!Array.isArray(courseIds) || courseIds.length < 1 || courseIds.length > 19 ||
      courseIds.some(id => typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id))) {
    throw new Error('Invalid course selection')
  }
  const ids = [...new Set(courseIds.map(id => id.toLowerCase()))]
  if (ids.length !== courseIds.length) throw new Error('Duplicate courses')
  const courses = await Course.find({ _id: { $in: ids }, published: true }).select('currentPrice')
  if (courses.length !== ids.length) throw new Error('Course not available')
  if (await Purchase.exists({ user: actor._id, course: { $in: ids } })) throw new Error('Course already purchased')
  const subtotal = courses.reduce((sum, course) => {
    const price = Number(course.currentPrice)
    if (!Number.isFinite(price) || price < 0) throw new Error('Invalid course price')
    return sum + Math.round(price * 100)
  }, 0)
  let discount = 0
  if (couponCode) {
    const coupon = await stripe.coupons.retrieve(couponCode)
    if (!coupon.valid || coupon.percent_off === null || coupon.percent_off < 0 || coupon.percent_off > 100 || coupon.applies_to?.products?.length) {
      throw new Error('Invalid coupon')
    }
    discount = coupon.percent_off
  }
  // Match the existing checkout: discount on subtotal, 10% tax on original subtotal.
  const amount = Math.round(subtotal * (1 - discount / 100) + subtotal * 0.1)
  if (!Number.isSafeInteger(amount) || amount < 50) throw new Error('Invalid order total')
  const customer = await getCustomer(clerkId)
  await atachPayment(paymentMethod, customer.id)
  const intent = await stripe.paymentIntents.create({
    amount, currency: 'usd', customer: customer.id, payment_method: paymentMethod,
    metadata: { orderId: generateNumericId(), orderVersion: '2', courseIds: ids.join(',') },
  })
  return intent.client_secret
}

export const retrievePayment = async (pi: string) => {
  const actor = await requireActor()
  const intent = await stripe.paymentIntents.retrieve(pi, { expand: ['payment_method'] })
  const customerId = typeof intent.customer === 'string' ? intent.customer : intent.customer?.id
  if (!actor.customerId || customerId !== actor.customerId || intent.status !== 'succeeded') throw new Error('Forbidden')
  const method = intent.payment_method
  return {
    amount: intent.amount,
    created: intent.created,
    metadata: { orderId: intent.metadata.orderId },
    payment_method: typeof method === 'string' || !method ? method : {
      card: method.card ? { brand: method.card.brand, last4: method.card.last4 } : null,
    },
  }
}

export const applyCoupon = async (code: string) => {
  await requireActor()
  const coupon = await stripe.coupons.retrieve(code)
  return { valid: coupon.valid && coupon.percent_off !== null && !coupon.applies_to?.products?.length, percent_off: coupon.percent_off ?? 0 }
}

export const getBalance = async () => {
  await requireAdmin()
  const data = await stripe.balance.retrieve()
  return data.available.reduce((sum, item) => sum + item.amount, 0) + data.pending.reduce((sum, item) => sum + item.amount, 0)
}
