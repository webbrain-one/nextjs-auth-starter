"use server";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Debug endpoint to check authentication configuration
 * This helps diagnose issues with NextAuth setup
 */
export async function GET(req: NextRequest) {
	// Only allow this endpoint in development or when explicitly enabled
	if (process.env.NODE_ENV !== "development" && process.env.ENABLE_AUTH_DEBUG !== "true") {
		return NextResponse.json(
			{ error: "Debug endpoint only available in development mode" },
			{ status: 403 }
		);
	}

	// Collect environment variables for debugging (mask secrets)
	const envVars = {
		// NextAuth core config
		NEXTAUTH_URL: process.env.NEXTAUTH_URL || "Not set",
		AUTH_SECRET: process.env.AUTH_SECRET ? "Set (masked)" : "Not set",
		NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? "Set (masked)" : "Not set",

		// OAuth providers
		GOOGLE_ID: process.env.GOOGLE_ID ? "Set (masked)" : "Not set",
		GOOGLE_SECRET: process.env.GOOGLE_SECRET ? "Set (masked)" : "Not set",
		GITHUB_ID: process.env.GITHUB_ID ? "Set (masked)" : "Not set",
		GITHUB_SECRET: process.env.GITHUB_SECRET ? "Set (masked)" : "Not set",
		MICROSOFT_ID: process.env.MICROSOFT_ID ? "Set (masked)" : "Not set",
		MICROSOFT_SECRET: process.env.MICROSOFT_SECRET ? "Set (masked)" : "Not set",

		// Email
		RESEND_API_KEY: process.env.RESEND_API_KEY ? "Set (masked)" : "Not set",

		// Deployment info
		NODE_ENV: process.env.NODE_ENV || "Not set",
		VERCEL_URL: process.env.VERCEL_URL || "Not set",
	};

	// Check for common configuration issues
	const issues = [];

	if (!process.env.NEXTAUTH_URL) {
		issues.push("NEXTAUTH_URL is not set. This is required for callbacks and redirects.");
	}

	if (!process.env.AUTH_SECRET && !process.env.NEXTAUTH_SECRET) {
		issues.push(
			"Neither AUTH_SECRET nor NEXTAUTH_SECRET is set. At least one is required for JWT encryption."
		);
	}

	// Check OAuth providers
	const oauthProviders = [
		{
			name: "Google",
			id: process.env.GOOGLE_ID,
			secret: process.env.GOOGLE_SECRET,
		},
		{
			name: "GitHub",
			id: process.env.GITHUB_ID,
			secret: process.env.GITHUB_SECRET,
		},
		{
			name: "Microsoft",
			id: process.env.MICROSOFT_ID,
			secret: process.env.MICROSOFT_SECRET,
		},
	];

	for (const provider of oauthProviders) {
		if (!provider.id || !provider.secret) {
			issues.push(
				`${provider.name} OAuth is missing ${!provider.id ? "ID" : ""}${!provider.id && !provider.secret ? " and " : ""}${!provider.secret ? "Secret" : ""}`
			);
		}
	}

	// Check email provider
	if (!process.env.RESEND_API_KEY) {
		issues.push("RESEND_API_KEY is not set. Email functionality will not work.");
	}

	return NextResponse.json({
		status: issues.length === 0 ? "ok" : "issues_found",
		environment: envVars,
		issues: issues.length > 0 ? issues : ["No configuration issues detected"],
		recommendations:
			issues.length > 0
				? [
						"Make sure all required environment variables are set in your .env.local file and in your Vercel project settings.",
					]
				: [],
	});
}
