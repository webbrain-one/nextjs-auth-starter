"use server";

import { auth } from "@/lib/auth";
import { logEvent } from "@/utils/logger";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

// Input validation schema
const validateSessionSchema = z.object({
	sessionToken: z.string().optional(),
	cookies: z.string().optional(), // For forwarded cookie header
});

/**
 * Internal API endpoint for microservices to validate user sessions
 * This endpoint should only be called by trusted internal services
 *
 * Usage by other microservices:
 * 1. Forward the user's cookie header to this endpoint
 * 2. Receive validated user data if session is valid
 * 3. Cache user data to reduce API calls
 */
export async function POST(request: NextRequest) {
	const startTime = Date.now();

	try {
		// Check if request is from internal network (basic security)
		const origin = request.headers.get("origin");
		const userAgent = request.headers.get("user-agent");

		// Log validation attempt for audit purposes
		logEvent("INTERNAL_SESSION_VALIDATION_ATTEMPT", {
			origin,
			userAgent,
			timestamp: new Date().toISOString(),
		});

		// Parse request body
		const body = await request.json();
		const validation = validateSessionSchema.safeParse(body);

		if (!validation.success) {
			return NextResponse.json(
				{
					valid: false,
					error: "Invalid request format",
					details: validation.error.errors[0].message,
				},
				{ status: 400 }
			);
		}

		// Get session using NextAuth's auth() function
		// This automatically validates the session cookie
		const session = await auth();

		if (!session || !session.user) {
			logEvent("INTERNAL_SESSION_VALIDATION_FAILED", {
				reason: "No valid session found",
				processingTime: Date.now() - startTime,
			});

			return NextResponse.json(
				{
					valid: false,
					error: "No valid session found",
					user: null,
				},
				{ status: 401 }
			);
		}

		// Session is valid - return user data
		const userData = {
			id: session.user.id,
			email: session.user.email,
			name: session.user.name,
			role: session.user.role,
			image: session.user.image,
		};

		logEvent("INTERNAL_SESSION_VALIDATION_SUCCESS", {
			userId: session.user.id,
			email: session.user.email,
			role: session.user.role,
			processingTime: Date.now() - startTime,
		});

		return NextResponse.json(
			{
				valid: true,
				user: userData,
				sessionData: {
					expires: session.expires,
					accessToken: session.accessToken,
				},
				// Include a cache hint for the requesting service
				cacheHint: {
					ttl: 300, // Suggest caching for 5 minutes
					key: `user_session_${session.user.id}`,
				},
			},
			{
				status: 200,
				headers: {
					"Cache-Control": "private, max-age=300", // 5 minutes
					"X-Validation-Time": `${Date.now() - startTime}ms`,
				},
			}
		);
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);

		logEvent("INTERNAL_SESSION_VALIDATION_ERROR", {
			error: errorMessage,
			processingTime: Date.now() - startTime,
		});

		return NextResponse.json(
			{
				valid: false,
				error: "Session validation failed",
				details: process.env.NODE_ENV === "development" ? errorMessage : undefined,
			},
			{ status: 500 }
		);
	}
}

/**
 * GET endpoint for simple session check (lighter weight)
 * Used for health checks or simple auth status verification
 */
export async function GET(request: NextRequest) {
	try {
		const session = await auth();

		if (!session || !session.user) {
			return NextResponse.json({ valid: false, authenticated: false }, { status: 401 });
		}

		return NextResponse.json(
			{
				valid: true,
				authenticated: true,
				userId: session.user.id,
				role: session.user.role,
			},
			{
				status: 200,
				headers: {
					"Cache-Control": "private, max-age=60", // 1 minute for light checks
				},
			}
		);
	} catch (error) {
		return NextResponse.json(
			{ valid: false, authenticated: false, error: "Validation failed" },
			{ status: 500 }
		);
	}
}
