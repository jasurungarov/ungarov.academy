'use client'

import { useEffect, useState } from 'react'
import { Button } from '../ui/button'
import { Bell } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@clerk/nextjs'
import { useParams } from 'next/navigation'
import { getCount } from '@/actions/notification.action'

function Notification() {
	const [count, setCount] = useState(0)

	const { userId, isLoaded, isSignedIn } = useAuth()
	const { lng } = useParams<{ lng: string }>()

	useEffect(() => {
		let active = true
		setCount(0)

		if (isLoaded && isSignedIn && userId) {
			getCount(userId)
				.then(data => {
					if (active) setCount(data)
				})
				.catch(() => {
					if (active) setCount(0)
				})
		}

		return () => {
			active = false
		}
	}, [isLoaded, isSignedIn, userId])

	if (!isLoaded || !isSignedIn) return null

	return (
		<Button
			size={'icon'}
			variant={count === 0 ? 'ghost' : 'secondary'}
			asChild
			className='relative'
		>
			<Link href={`/${lng}/profile/notifications`} prefetch={false} aria-label='notification-btn'>
				<Bell size={20}/>
				{count > 0 && (
					<div className='absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive'>
						{count}
					</div>
				)}
			</Link>
		</Button>
	)
}

export default Notification