import { Resend } from "resend";

// Initialize Resend with API key from environment variables
// Use a conditional to handle missing API key during build time
const getResendClient = () => {
	const apiKey = process.env.RESEND_API_KEY;
	if (!apiKey) {
		console.warn("Resend API key is not set. Email functionality will be disabled.");
		return null;
	}
	return new Resend(apiKey);
};

const resendClient = getResendClient();

// Default sender email address
const DEFAULT_FROM_EMAIL = "auth@quasar.nexus";

/**
 * Email service for sending various types of authentication emails
 */
export const EmailService = {
	/**
	 * Send a verification email to a user
	 * @param email User's email address
	 * @param name User's name
	 * @param token Verification token
	 * @param verificationUrl URL for email verification
	 */
	sendVerificationEmail: async (
		email: string,
		name: string,
		token: string,
		verificationUrl: string
	) => {
		const subject = "Verify your email address";

		try {
			// Check if resendClient is available
			if (!resendClient) {
				console.warn("Email functionality is disabled due to missing API key");
				return { success: false, error: "Email service not configured" };
			}

			const { data, error } = await resendClient.emails.send({
				from: DEFAULT_FROM_EMAIL,
				to: email,
				subject,
				html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1 style="color: #6366f1;">QUASAR NEXUS</h1>
            </div>
            <div style="background: #f9fafb; border-radius: 10px; padding: 20px; border: 1px solid #e5e7eb;">
              <h2 style="margin-top: 0; color: #111827;">Verify Your Email Address</h2>
              <p>Hello ${name},</p>
              <p>Thank you for registering with Quasar Nexus. Please verify your email address by clicking the button below:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${verificationUrl}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Verify Email Address</a>
              </div>
              <p>Or copy and paste this URL into your browser:</p>
              <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 5px; font-size: 14px;">${verificationUrl}</p>
              <p>This link will expire in 24 hours.</p>
              <p>If you didn't sign up for a Quasar Nexus account, you can safely ignore this email.</p>
            </div>
            <div style="text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px;">
              <p>&copy; ${new Date().getFullYear()} Quasar Nexus. All rights reserved.</p>
            </div>
          </div>
        `,
			});

			if (error) {
				console.error("Error sending verification email:", error);
				throw new Error(`Failed to send verification email: ${error.message}`);
			}

			return { success: true, messageId: data?.id };
		} catch (error) {
			console.error("Error in sendVerificationEmail:", error);
			throw error;
		}
	},

	/**
	 * Send a password reset email to a user
	 * @param email User's email address
	 * @param name User's name
	 * @param token Reset token
	 * @param resetUrl URL for password reset
	 */
	sendPasswordResetEmail: async (email: string, name: string, token: string, resetUrl: string) => {
		const subject = "Reset your password";

		try {
			// Check if resendClient is available
			if (!resendClient) {
				console.warn("Email functionality is disabled due to missing API key");
				return { success: false, error: "Email service not configured" };
			}

			const { data, error } = await resendClient.emails.send({
				from: DEFAULT_FROM_EMAIL,
				to: email,
				subject,
				html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1 style="color: #6366f1;">QUASAR NEXUS</h1>
            </div>
            <div style="background: #f9fafb; border-radius: 10px; padding: 20px; border: 1px solid #e5e7eb;">
              <h2 style="margin-top: 0; color: #111827;">Reset Your Password</h2>
              <p>Hello ${name},</p>
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Reset Password</a>
              </div>
              <p>Or copy and paste this URL into your browser:</p>
              <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 5px; font-size: 14px;">${resetUrl}</p>
              <p>This link will expire in 1 hour.</p>
              <p>If you didn't request a password reset, you can safely ignore this email.</p>
            </div>
            <div style="text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px;">
              <p>&copy; ${new Date().getFullYear()} Quasar Nexus. All rights reserved.</p>
            </div>
          </div>
        `,
			});

			if (error) {
				console.error("Error sending password reset email:", error);
				throw new Error(`Failed to send password reset email: ${error.message}`);
			}

			return { success: true, messageId: data?.id };
		} catch (error) {
			console.error("Error in sendPasswordResetEmail:", error);
			throw error;
		}
	},

	/**
	 * Send a welcome email to a new user
	 * @param email User's email address
	 * @param name User's name
	 */
	sendWelcomeEmail: async (email: string, name: string) => {
		const subject = "Welcome to Quasar Nexus";

		try {
			// Check if resendClient is available
			if (!resendClient) {
				console.warn("Email functionality is disabled due to missing API key");
				return { success: false, error: "Email service not configured" };
			}

			const { data, error } = await resendClient.emails.send({
				from: DEFAULT_FROM_EMAIL,
				to: email,
				subject,
				html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1 style="color: #6366f1;">QUASAR NEXUS</h1>
            </div>
            <div style="background: #f9fafb; border-radius: 10px; padding: 20px; border: 1px solid #e5e7eb;">
              <h2 style="margin-top: 0; color: #111827;">Welcome to Quasar Nexus!</h2>
              <p>Hello ${name},</p>
              <p>Thank you for joining Quasar Nexus. We're excited to have you on board!</p>
              <p>With your new account, you can:</p>
              <ul style="padding-left: 20px; line-height: 1.6;">
                <li>Access all our quantum computing resources</li>
                <li>Connect with other quantum enthusiasts</li>
                <li>Explore cutting-edge quantum technologies</li>
                <li>Participate in our community forums</li>
              </ul>
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://quasar.nexus/dashboard" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
              </div>
              <p>If you have any questions or need assistance, please don't hesitate to contact our support team at support@quasar.nexus.</p>
            </div>
            <div style="text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px;">
              <p>&copy; ${new Date().getFullYear()} Quasar Nexus. All rights reserved.</p>
            </div>
          </div>
        `,
			});

			if (error) {
				console.error("Error sending welcome email:", error);
				throw new Error(`Failed to send welcome email: ${error.message}`);
			}

			return { success: true, messageId: data?.id };
		} catch (error) {
			console.error("Error in sendWelcomeEmail:", error);
			throw error;
		}
	},
};

export default EmailService;
