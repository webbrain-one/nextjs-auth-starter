/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	generateBuildId: () => `build-${new Date().toISOString()}`,
	serverExternalPackages: ['@prisma/client', 'prisma'],
};

module.exports = nextConfig;
