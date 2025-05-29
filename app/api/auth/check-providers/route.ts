"use server";

import { NextResponse } from "next/server";

/**
 * Simple endpoint to check if OAuth providers are properly configured
 * Following Auth.js v5 environment variable naming convention with AUTH_ prefix
 */
export async function GET() {
	try {
		// Check if OAuth providers are configured using standard Auth.js v5 environment variable names
		const providers = {
			google: {
				configured: Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET),
				id: process.env.AUTH_GOOGLE_ID ? `${process.env.AUTH_GOOGLE_ID.substring(0, 5)}...` : null,
			},
			github: {
				configured: Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET),
				id: process.env.AUTH_GITHUB_ID ? `${process.env.AUTH_GITHUB_ID.substring(0, 5)}...` : null,
			},
			microsoft: {
				configured: Boolean(process.env.AUTH_AZURE_ID && process.env.AUTH_AZURE_SECRET),
				id: process.env.AUTH_AZURE_ID ? `${process.env.AUTH_AZURE_ID.substring(0, 5)}...` : null,
			},
		};

		// Check NextAuth core configuration
		const coreConfig = {
			nextAuthUrl: process.env.NEXTAUTH_URL || null,
			authSecret: Boolean(process.env.AUTH_SECRET),
			// Auth.js v5 uses AUTH_SECRET as the primary secret
			hasValidSecret: Boolean(process.env.AUTH_SECRET),
		};

		return NextResponse.json({
			status: "success",
			providers,
			coreConfig,
			message: "OAuth provider configuration check completed",
		});
	} catch (error) {
		console.error("Error checking OAuth providers:", error);
		return NextResponse.json(
			{ status: "error", message: "Failed to check OAuth providers" },
			{ status: 500 }
		);
	}
}
