import { type AsyncRouteProps, resolveRouteProps } from "@/lib/route-props";
import TopBar from '@/components/shared/top-bar'
import { translation } from '@/i18n/server'
import { LngParams } from '@/types'
import CheckoutElement from './_components/checkout-element'
import { auth } from '@clerk/nextjs/server'
import { getCustomerCards } from '@/actions/customer.action'
import { Metadata } from 'next'

export const metadata: Metadata = {
	title: 'Ungarov Academy | Checkout',
	description: 'Kurslarni sotib olish sahifasi',
}

async function Page({ params }: LngParams) {
	const { userId } = await auth()
	const { t } = await translation(params.lng)

	const cards = await getCustomerCards(userId!)

	return (
		<>
			<TopBar label={'shoppingCart'} extra={t('checkout')} />
			<CheckoutElement cards={JSON.parse(JSON.stringify(cards))}/>
		</>
	)
}

export default async function Route(props: AsyncRouteProps<Parameters<typeof Page>[0]>) {
  return Page(await resolveRouteProps<Parameters<typeof Page>[0]>(props));
}
