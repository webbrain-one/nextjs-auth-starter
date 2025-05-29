import bcrypt from "bcryptjs";
import { closeDatabaseConnection, getPrismaClient } from "./database";

export interface CreateUserData {
	name: string;
	email: string;
	password: string;
	role?: string;
}

export interface UserAuthResult {
	id: string;
	email: string;
	name: string | null;
	role: string;
	image: string | null;
}

interface TestUser {
	id: string;
	email: string;
	name: string;
	role: string;
	image: string | null;
	password: string;
	lastActive?: Date;
}

// In-memory user store for testing
const testUsers = new Map<string, TestUser>();

/**
 * Check if we're in test environment
 */
function isTestEnvironment(): boolean {
	return (
		process.env.NODE_ENV === "test" ||
		process.env.PLAYWRIGHT_TEST === "true" ||
		process.env.NEXTAUTH_SECRET?.includes("test") === true ||
		process.env.AUTH_SECRET?.includes("test") === true
	);
}

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
	const saltRounds = 12;
	return bcrypt.hash(password, saltRounds);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
	return bcrypt.compare(password, hash);
}

/**
 * Create a new user
 */
export async function createUser(userData: CreateUserData): Promise<UserAuthResult> {
	if (isTestEnvironment()) {
		// Mock user creation for testing
		const userId = `test-user-${Date.now()}-${Math.random()}`;
		const hashedPassword = await hashPassword(userData.password);

		// Check if user already exists in test store
		for (const [, user] of testUsers) {
			if (user.email === userData.email) {
				throw new Error("User with this email already exists");
			}
		}

		const user: TestUser = {
			id: userId,
			email: userData.email,
			name: userData.name,
			role: userData.role || "user",
			image: null,
			password: hashedPassword,
		};

		testUsers.set(userId, user);

		return {
			id: user.id,
			email: user.email,
			name: user.name,
			role: user.role,
			image: user.image,
		};
	}

	try {
		console.log("Attempting to connect to database...");
		const prisma = getPrismaClient();

		// Test database connection
		await prisma.$connect();
		console.log("Database connection successful");

		// Check if user already exists
		console.log("Checking for existing user with email:", userData.email);
		const existingUser = await prisma.user.findUnique({
			where: { email: userData.email },
		});

		if (existingUser) {
			console.log("User already exists with email:", userData.email);
			throw new Error("User with this email already exists");
		}

		// Hash the password
		console.log("Hashing password...");
		const hashedPassword = await hashPassword(userData.password);
		console.log("Password hashed successfully");

		// Create the user
		console.log("Creating user in database...");
		const user = await prisma.user.create({
			data: {
				name: userData.name,
				email: userData.email,
				password: hashedPassword,
				role: userData.role || "user",
				verified: false,
			},
			select: {
				id: true,
				email: true,
				name: true,
				role: true,
				image: true,
			},
		});

		console.log("User created successfully with ID:", user.id);
		return user;
	} catch (error) {
		console.error("Database operation failed:", error);

		// Provide more specific error messages
		if (error instanceof Error) {
			if (error.message.includes("SQLITE_READONLY")) {
				throw new Error("Database is in read-only mode. Please check file permissions.");
			}
			if (error.message.includes("SQLITE_CANTOPEN")) {
				throw new Error(
					"Cannot open database file. Please check if the database exists and is accessible."
				);
			}
			if (error.message.includes("P2002")) {
				throw new Error("User with this email already exists");
			}
			if (error.message.includes("database")) {
				throw new Error(`Database error: ${error.message}`);
			}
		}

		// Re-throw the original error if it's not a database-specific issue
		throw error;
	}
}

/**
 * Authenticate a user with email and password
 */
export async function authenticateUser(
	email: string,
	password: string
): Promise<UserAuthResult | null> {
	if (isTestEnvironment()) {
		// Mock authentication for testing
		for (const [, user] of testUsers) {
			if (user.email === email) {
				const isPasswordValid = await verifyPassword(password, user.password);
				if (isPasswordValid) {
					return {
						id: user.id,
						email: user.email,
						name: user.name,
						role: user.role,
						image: user.image,
					};
				}
			}
		}
		return null;
	}

	const prisma = getPrismaClient();

	// Find user by email
	const user = await prisma.user.findUnique({
		where: { email },
		select: {
			id: true,
			email: true,
			name: true,
			role: true,
			image: true,
			password: true,
		},
	});

	if (!user) {
		return null;
	}

	// Verify password
	const isPasswordValid = await verifyPassword(password, user.password);

	if (!isPasswordValid) {
		return null;
	}

	// Update last active timestamp
	await prisma.user.update({
		where: { id: user.id },
		data: { lastActive: new Date() },
	});

	// Log authentication event
	await prisma.auditLog.create({
		data: {
			userId: user.id,
			action: "USER_AUTHENTICATED",
		},
	});

	// Return user data without password
	return {
		id: user.id,
		email: user.email,
		name: user.name,
		role: user.role,
		image: user.image,
	};
}

/**
 * Get user by ID
 */
export async function getUserById(id: string): Promise<UserAuthResult | null> {
	if (isTestEnvironment()) {
		const user = testUsers.get(id);
		if (user) {
			return {
				id: user.id,
				email: user.email,
				name: user.name,
				role: user.role,
				image: user.image,
			};
		}
		return null;
	}

	const prisma = getPrismaClient();

	const user = await prisma.user.findUnique({
		where: { id },
		select: {
			id: true,
			email: true,
			name: true,
			role: true,
			image: true,
			verified: true,
		},
	});

	return user;
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string): Promise<UserAuthResult | null> {
	if (isTestEnvironment()) {
		for (const [, user] of testUsers) {
			if (user.email === email) {
				return {
					id: user.id,
					email: user.email,
					name: user.name,
					role: user.role,
					image: user.image,
				};
			}
		}
		return null;
	}

	const prisma = getPrismaClient();

	const user = await prisma.user.findUnique({
		where: { email },
		select: {
			id: true,
			email: true,
			name: true,
			role: true,
			image: true,
			verified: true,
		},
	});

	return user;
}

/**
 * Update user's last active timestamp
 */
export async function updateLastActive(userId: string): Promise<void> {
	if (isTestEnvironment()) {
		// In test mode, just update the in-memory store
		const user = testUsers.get(userId);
		if (user) {
			user.lastActive = new Date();
		}
		return;
	}

	const prisma = getPrismaClient();

	await prisma.user.update({
		where: { id: userId },
		data: { lastActive: new Date() },
	});
}

/**
 * Log user action for audit purposes
 */
export async function logUserAction(userId: string, action: string): Promise<void> {
	if (isTestEnvironment()) {
		// In test mode, just log to console
		console.log(`[TEST] User ${userId} performed action: ${action}`);
		return;
	}

	const prisma = getPrismaClient();

	await prisma.auditLog.create({
		data: {
			userId,
			action,
		},
	});
}

// Export closeDatabaseConnection from database module
export { closeDatabaseConnection };
