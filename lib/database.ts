import { PrismaClient } from "../generated/prisma/index.js";

// Singleton pattern for Prisma client
let prisma: PrismaClient | null = null;

/**
 * Get Prisma client instance with proper configuration for environment
 */
export function getPrismaClient(): PrismaClient {
	if (!prisma) {
		const isProduction = process.env.NODE_ENV === "production";
		const isVercel = process.env.VERCEL === "1";

		// Always require DATABASE_URL for both development and production
		if (!process.env.DATABASE_URL) {
			throw new Error(
				"DATABASE_URL environment variable is required. " +
					"Please add your Supabase DATABASE_URL to your environment variables."
			);
		}

		if (isProduction || isVercel) {
			// Production: Use Supabase PostgreSQL
			console.log("🚀 Production: Connecting to Supabase PostgreSQL...");

			prisma = new PrismaClient({
				datasources: {
					db: {
						url: process.env.DATABASE_URL,
					},
				},
				log: ["error", "warn"],
			});
		} else {
			// Development: Also use PostgreSQL from environment variables
			console.log("🏗️  Development: Using PostgreSQL database...");
			console.log(`📡 Database URL: ${process.env.DATABASE_URL?.substring(0, 50)}...`);

			prisma = new PrismaClient({
				datasources: {
					db: {
						url: process.env.DATABASE_URL,
					},
				},
				log: ["query", "info", "warn", "error"],
			});
		}
	}

	return prisma;
}

/**
 * Close database connection
 */
export async function closeDatabaseConnection(): Promise<void> {
	if (prisma) {
		await prisma.$disconnect();
		prisma = null;
	}
}
