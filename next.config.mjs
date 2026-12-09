/** @type {import('next').NextConfig} */
const nextConfig = {
	async redirects() {
		return [
			{ source: '/og-image.png', destination: '/og-image-v2.png', permanent: true },
			{ source: '/readme-banner.png', destination: '/og-image-v2.png', permanent: true },
		]
	},
	images: {
		remotePatterns: [
			{ protocol: 'https', hostname: '*' },
			{ protocol: 'http', hostname: '*' },
		],
	},
}

export default nextConfig
