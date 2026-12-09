'use client'

import { cn } from '@/lib/utils'
import Image from 'next/image'
import { useState } from 'react'

interface Props {
	src: string
	alt: string
	className?: string
	sizes?: string
	priority?: boolean
}
function CustomImage({ alt, src, className, sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw', priority = false }: Props) {
	const [loading, setLoading] = useState(true)
	const [failedSrc, setFailedSrc] = useState<string | null>(null)
	const imageSrc = src && src !== failedSrc && (/^https?:\/\//i.test(src) || /^\/(?!\/)/.test(src)) ? src : '/ungarov_logo.svg'

	return (
		<Image
			src={imageSrc}
			alt={alt}
			fill
			sizes={sizes}
			priority={priority}
			className={cn(
				'object-cover duration-700 ease-in-out transition-all scale-100 blur-0 grayscale-0',
				loading && !priority && 'scale-110 blur-2xl grayscale',
				className
			)}
			onLoad={() => setLoading(false)}
			onError={() => { setLoading(false); if (imageSrc === src) setFailedSrc(src) }}
		/>
	)
}

export default CustomImage