"use server";
// app/api/auth/register/route.ts
/**
 * Registration endpoint that creates users locally in the authentication microservice.
 *
 * Architecture Flow:
 * 1. User submits registration form to auth.quasar.nexus
 * 2. This endpoint validates the input and creates the user locally
 * 3. JWT token is generated and managed by NextAuth.js
 * 4. JWT token can be used for requests across the Quasar ecosystem
 * 5. Other microservices can validate the JWT using the shared secret
 * 6. Welcome email is sent via Resend email service
 */

import { logEvent } from "@/utils/logger";
import { type NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid"; // For request IDs
import { z } from "zod";

// Input validation schema with improved password validation
const registerSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	email: z.string().email("Invalid email address"),
	password: z
		.string()
		.min(8, "Password must be at least 8 characters")
		.refine((password) => /[A-Z]/.test(password), {
			message: "Password must contain at least one uppercase letter",
		})
		.refine((password) => /[0-9]/.test(password), {
			message: "Password must contain at least one number",
		})
		.refine((password) => /[^a-zA-Z0-9]/.test(password), {
			message: "Password must contain at least one special character",
		}),
	acceptedTerms: z.boolean().refine((val) => val === true, {
		message: "You must accept the terms and privacy policy",
	}),
});

export async function POST(request: NextRequest) {
	const requestId = uuidv4();
	try {
		// Parse and validate request body
		const body = await request.json();

		logEvent("REGISTRATION_ATTEMPT", {
			requestId,
			name: body.name,
			email: body.email,
			acceptedTerms: body.acceptedTerms,
		});

		const validation = registerSchema.safeParse(body);

		if (!validation.success) {
			// Log validation errors for debugging
			logEvent("VALIDATION_ERROR", { requestId, errors: validation.error.errors });

			return NextResponse.json(
				{
					message: validation.error.errors[0].message,
					field: validation.error.errors[0].path[0],
				},
				{ status: 400 }
			);
		}

		try {
			// Dynamically import createUser only on the server
			const { createUser } = await import("@/lib/user-service");

			logEvent("USER_CREATION_ATTEMPT", { requestId, email: body.email });

			// Create user locally using the user service
			logEvent("USER_CREATION_ATTEMPT", {
				requestId,
				name: validation.data.name,
				email: validation.data.email,
				role: "user",
			});

			const user = await createUser({
				name: validation.data.name,
				email: validation.data.email,
				password: validation.data.password,
				role: "user", // Default role for new registrations
			});

			logEvent("USER_CREATED_SUCCESS", { requestId, userId: user.id, email: user.email });

			// Send welcome email if Resend is configured
			try {
				const { EmailService } = await import("@/lib/email");
				await EmailService.sendWelcomeEmail(user.email, user.name || user.email.split("@")[0]);
				logEvent("WELCOME_EMAIL_SENT", { requestId, userId: user.id, email: user.email });

				// Send verification email
				const token = Buffer.from(`${user.email}-${Date.now()}`).toString("base64");
				const verificationUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}`;
				await EmailService.sendVerificationEmail(
					user.email,
					user.name || user.email.split("@")[0],
					token,
					verificationUrl
				);
				logEvent("VERIFICATION_EMAIL_SENT", { requestId, userId: user.id, email: user.email });
			} catch (emailError) {
				// Log email error but don't fail the registration
				const emailErrorMessage =
					emailError instanceof Error ? emailError.message : String(emailError);
				logEvent("WELCOME_EMAIL_ERROR", {
					requestId,
					userId: user.id,
					email: user.email,
					error: emailErrorMessage,
				});
				console.warn(
					"Failed to send welcome or verification email, but registration was successful:",
					emailErrorMessage
				);
			}

			// Return success response with user data (without password)
			return NextResponse.json(
				{
					message: "Registration successful",
					user: {
						id: user.id,
						email: user.email,
						name: user.name,
						role: user.role,
					},
				},
				{ status: 201 }
			);
		} catch (error: unknown) {
			const errorMessage = error instanceof Error ? error.message : String(error);
			const errorStack = error instanceof Error ? error.stack : undefined;

			logEvent("USER_CREATION_ERROR", {
				requestId,
				message: errorMessage,
				stack: errorStack,
				inputData: {
					name: validation.data.name,
					email: validation.data.email,
					// Password should not be logged
					role: "user",
				},
			});

			// Handle specific error cases
			if (errorMessage.includes("already exists")) {
				return NextResponse.json(
					{ message: "A user with this email already exists" },
					{ status: 409 } // Conflict
				);
			}
			if (
				errorMessage.toLowerCase().includes("database") ||
				errorMessage.toLowerCase().includes("prisma")
			) {
				// More specific error for database-related issues
				logEvent("DATABASE_CONNECTION_ERROR_DETAIL", {
					requestId,
					originalError: errorMessage,
					inputEmail: validation.data.email,
				});
				return NextResponse.json(
					{
						message:
							"A database error occurred. Please check server logs for details and try again later.",
						error: process.env.NODE_ENV === "development" ? errorMessage : "Internal Server Error",
					},
					{ status: 500 }
				);
			}

			return NextResponse.json(
				{
					message: "Failed to create user account",
					error: process.env.NODE_ENV === "development" ? errorMessage : undefined,
				},
				{ status: 500 }
			);
		}
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		const errorStack = error instanceof Error ? error.stack : undefined;
		logEvent("REGISTRATION_ERROR", { requestId, error: errorMessage, stack: errorStack });
		return NextResponse.json({ message: "An error occurred during registration" }, { status: 500 });
	}
}
