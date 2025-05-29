"use server";

import { NextResponse } from "next/server";

/**
 * Endpoint to check if email service is properly configured
 * Tests Resend email service configuration for the authentication system
 */
export async function GET() {
	try {
		// Check email service configuration
		const emailConfig = {
			resend: {
				configured: Boolean(process.env.RESEND_API_KEY),
				hasApiKey: Boolean(process.env.RESEND_API_KEY),
				keyPrefix: process.env.RESEND_API_KEY
					? `${process.env.RESEND_API_KEY.substring(0, 8)}...`
					: null,
			},
			nodemailer: {
				configured: Boolean(
					process.env.EMAIL_SERVER_HOST &&
						process.env.EMAIL_SERVER_PORT &&
						process.env.EMAIL_SERVER_USER &&
						process.env.EMAIL_SERVER_PASSWORD
				),
				hasSmtpConfig: Boolean(process.env.EMAIL_SERVER_HOST),
			},
			emailFrom: {
				configured: Boolean(process.env.EMAIL_FROM),
				address: process.env.EMAIL_FROM || null,
			},
		};

		// Determine overall email service status
		const isEmailConfigured = emailConfig.resend.configured || emailConfig.nodemailer.configured;
		const hasFromAddress = emailConfig.emailFrom.configured;

		const overallStatus = isEmailConfigured && hasFromAddress ? "configured" : "missing_config";

		return NextResponse.json({
			status: "success",
			emailService: overallStatus,
			config: emailConfig,
			message:
				isEmailConfigured && hasFromAddress
					? "Email service is properly configured"
					: "Email service configuration incomplete - check RESEND_API_KEY and EMAIL_FROM environment variables",
		});
	} catch (error) {
		console.error("Error checking email configuration:", error);
		return NextResponse.json(
			{ status: "error", message: "Failed to check email configuration" },
			{ status: 500 }
		);
	}
}
