"use server";

import { getPrismaClient } from "@/lib/database";
import { EmailService } from "@/lib/email";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

// Input validation schema
const verifyEmailSchema = z.object({
	token: z.string().min(1, "Token is required"),
});

/**
 * Handle email verification
 */
export async function GET(request: NextRequest) {
	try {
		// Extract token from URL
		const token = request.nextUrl.searchParams.get("token");

		if (!token) {
			return NextResponse.redirect(new URL("/error?error=MissingToken", request.url));
		}

		const validation = verifyEmailSchema.safeParse({ token });

		if (!validation.success) {
			return NextResponse.redirect(new URL("/error?error=InvalidToken", request.url));
		}

		// Decode the token to extract email and timestamp
		let decodedToken: string;
		try {
			decodedToken = Buffer.from(token, "base64").toString();
		} catch (error) {
			return NextResponse.redirect(new URL("/error?error=InvalidToken", request.url));
		}

		const [email, issuedAt] = decodedToken.split("-");
		if (!email || !issuedAt || !email.includes("@")) {
			return NextResponse.redirect(new URL("/error?error=InvalidToken", request.url));
		}

		// Check token expiry (24 hours)
		const issuedAtMs = Number.parseInt(issuedAt, 10);
		const now = Date.now();
		const expiresIn = 24 * 60 * 60 * 1000; // 24 hours
		if (Number.isNaN(issuedAtMs) || now - issuedAtMs > expiresIn) {
			return NextResponse.redirect(new URL("/error?error=TokenExpired", request.url));
		}

		// Find user by email and update 'verified' field
		const prisma = getPrismaClient();
		const user = await prisma.user.findUnique({ where: { email } });
		if (!user) {
			return NextResponse.redirect(new URL("/error?error=UserNotFound", request.url));
		}

		if (user.verified) {
			return NextResponse.redirect(new URL("/verified?already=true", request.url));
		}

		await prisma.user.update({
			where: { email },
			data: { verified: true },
		});

		return NextResponse.redirect(new URL("/verified", request.url));
	} catch (error) {
		console.error("Email verification error:", error);
		return NextResponse.redirect(new URL("/error?error=VerificationFailed", request.url));
	}
}

/**
 * Handle email verification request (send verification email)
 */
export async function POST(request: NextRequest) {
	try {
		// Parse and validate request body
		const body = await request.json();
		const { email, name } = body;

		if (!email) {
			return NextResponse.json({ message: "Email is required" }, { status: 400 });
		}

		// Generate verification token
		const token = Buffer.from(`${email}-${Date.now()}`).toString("base64");
		const verificationUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}`;

		try {
			// Send verification email
			await EmailService.sendVerificationEmail(
				email,
				name || email.split("@")[0], // Use name if provided, otherwise extract from email
				token,
				verificationUrl
			);

			// Return success response
			return NextResponse.json(
				{ message: "Verification email sent successfully" },
				{ status: 200 }
			);
		} catch (error) {
			console.error("Error sending verification email:", error);
			return NextResponse.json(
				{
					message: "Failed to send verification email. Please try again later.",
				},
				{ status: 500 }
			);
		}
	} catch (error) {
		console.error("Email verification request error:", error);
		return NextResponse.json(
			{ message: "An error occurred during the verification email process" },
			{ status: 500 }
		);
	}
}
