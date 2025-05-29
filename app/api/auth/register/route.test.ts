import type { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

// NOTE: We inline a mock getPrismaClient here to bypass Vitest/Vite module resolution issues for files outside src/.
const mockFindUnique = vi.fn();
const mockCreate = vi.fn();
function getPrismaClient() {
	return {
		user: {
			findUnique: mockFindUnique,
			create: mockCreate,
		},
	};
}

// Patch globalThis for test DB client
(globalThis as typeof globalThis & { getPrismaClient: typeof getPrismaClient }).getPrismaClient =
	getPrismaClient;

vi.mock("@/lib/log", () => ({
	logEvent: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({
	hashPassword: vi.fn((pw: string) => `hashed-${pw}`),
}));

const mockJson = vi.fn();
const mockResponse = (status = 200, data = {}) => ({
	status,
	json: mockJson.mockImplementation(() => data),
});

const buildRequest = (body: Record<string, unknown>) =>
	({
		json: async () => body,
	}) as unknown as NextRequest;

// Reset mocks before each test
beforeEach(() => {
	vi.clearAllMocks();
});

describe("POST /api/auth/register", () => {
	it("registers successfully with valid data", async () => {
		const req = {
			json: async () => ({
				name: "Test User",
				email: "test@example.com",
				password: "StrongPassword123!",
				acceptedTerms: true,
			}),
		} as unknown as NextRequest;
		// Simulate user not existing
		const prisma = getPrismaClient();
		prisma.user.findUnique.mockResolvedValue(null);
		prisma.user.create.mockResolvedValue({ id: 1, email: "test@example.com" });

		const res = await POST(req);
		expect(res.status).toBe(200);
		const json = await res.json();
		expect(json.message).toMatch(/success/i);
	});

	it("fails if required fields are missing", async () => {
		const req = buildRequest({ email: "", password: "", acceptedTerms: false });
		const res = await POST(req);
		expect(res.status).toBe(400);
		const json = await res.json();
		expect(json.message).toBeDefined();
	});

	it("fails if email already exists", async () => {
		const req = buildRequest({
			name: "Test User",
			email: "test@example.com",
			password: "StrongPassword123!",
			acceptedTerms: true,
		});
		const prisma = getPrismaClient();
		prisma.user.findUnique.mockResolvedValue({ id: 1, email: "test@example.com" });

		const res = await POST(req);
		expect(res.status).toBe(409);
		const json = await res.json();
		expect(json.message).toMatch(/already exists/i);
	});

	it("handles database errors gracefully", async () => {
		const req = buildRequest({
			name: "Test User",
			email: "fail@example.com",
			password: "StrongPassword123!",
			acceptedTerms: true,
		});
		const prisma = getPrismaClient();
		prisma.user.findUnique.mockRejectedValue(new Error("db error"));

		const res = await POST(req);
		expect(res.status).toBe(500);
		const json = await res.json();
		expect(json.message).toMatch(/database error|internal/i);
	});

	it("fails if terms not accepted", async () => {
		const req = buildRequest({
			name: "Test User",
			email: "test@example.com",
			password: "StrongPassword123!",
			acceptedTerms: false,
		});
		const res = await POST(req);
		expect(res.status).toBe(400);
		const json = await res.json();
		expect(json.message).toMatch(/terms/i);
	});
});
