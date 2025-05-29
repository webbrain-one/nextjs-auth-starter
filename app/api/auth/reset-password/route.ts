"use server";

import { EmailService } from "@/lib/email";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

// Input validation schema
const resetPasswordSchema = z.object({
	email: z.string().email("Invalid email address"),
});

/**
 * Handle password reset request
 */
export async function POST(request: NextRequest) {
	try {
		// Parse and validate request body
		const body = await request.json();
		const validation = resetPasswordSchema.safeParse(body);

		if (!validation.success) {
			return NextResponse.json({ message: validation.error.errors[0].message }, { status: 400 });
		}

		const { email } = validation.data;

		// In a real implementation, you would:
		// 1. Check if the user exists in your database
		// 2. Generate a secure reset token and store it with an expiry
		// 3. Create a reset URL with the token

		// For this example, we'll simulate these steps
		const token = Buffer.from(`${email}-${Date.now()}`).toString("base64");
		const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;

		try {
			// Send password reset email
			await EmailService.sendPasswordResetEmail(
				email,
				email.split("@")[0], // Simple name extraction from email
				token,
				resetUrl
			);

			// Return success response
			return NextResponse.json(
				{
					message: "If an account exists with that email, a password reset link has been sent.",
				},
				{ status: 200 }
			);
		} catch (error) {
			console.error("Error sending password reset email:", error);
			return NextResponse.json(
				{
					message: "Failed to send password reset email. Please try again later.",
				},
				{ status: 500 }
			);
		}
	} catch (error) {
		console.error("Password reset error:", error);
		return NextResponse.json(
			{ message: "An error occurred during the password reset process" },
			{ status: 500 }
		);
	}
}
