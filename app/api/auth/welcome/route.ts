"use server";

import { EmailService } from "@/lib/email";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

// Input validation schema
const welcomeEmailSchema = z.object({
	email: z.string().email("Invalid email address"),
	name: z.string().optional(),
});

/**
 * Handle welcome email request
 */
export async function POST(request: NextRequest) {
	try {
		// Parse and validate request body
		const body = await request.json();
		const validation = welcomeEmailSchema.safeParse(body);

		if (!validation.success) {
			return NextResponse.json({ message: validation.error.errors[0].message }, { status: 400 });
		}

		const { email, name } = validation.data;

		try {
			// Send welcome email
			await EmailService.sendWelcomeEmail(
				email,
				name || email.split("@")[0] // Use name if provided, otherwise extract from email
			);

			// Return success response
			return NextResponse.json({ message: "Welcome email sent successfully" }, { status: 200 });
		} catch (error) {
			console.error("Error sending welcome email:", error);
			return NextResponse.json(
				{ message: "Failed to send welcome email. Please try again later." },
				{ status: 500 }
			);
		}
	} catch (error) {
		console.error("Welcome email error:", error);
		return NextResponse.json(
			{ message: "An error occurred during the welcome email process" },
			{ status: 500 }
		);
	}
}
