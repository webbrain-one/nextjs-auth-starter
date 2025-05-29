import { expect, test } from "@playwright/test";

const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL || "playwright-test@example.com"; // Use consistent test user
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD || "TestPassword123!"; // Updated to meet password requirements
const PROTECTED_PAGE_URL = "/dashboard"; // Assuming /dashboard is a protected route
const SIGNIN_URL = "/signin"; // Default NextAuth.js sign-in page
const SIGNUP_URL = "/signup"; // User to confirm this - assuming /signup

test.describe("Authentication and Authorization Flows", () => {
	test.beforeEach(async ({ page }) => {
		// BaseURL is set in playwright.config.ts
		// For live deployment testing, ensure baseURL points to the deployed auth service URL.
	});

	test("should display signup form correctly", async ({ page }) => {
		await page.goto(SIGNUP_URL);
		await expect(page.getByRole("heading", { name: /create your account/i })).toBeVisible();

		// Verify form elements are present
		await expect(page.getByLabel(/full name/i)).toBeVisible();
		await expect(page.getByLabel(/email address/i)).toBeVisible();
		await expect(page.getByLabel(/password/i)).toBeVisible();
		await expect(page.locator('label[for="terms-checkbox"]').first()).toBeVisible();
		await expect(page.getByRole("button", { name: /create account/i })).toBeVisible();
	});

	test("should redirect to sign-in page when accessing a protected route unauthenticated", async ({
		page,
	}) => {
		await page.goto(PROTECTED_PAGE_URL);
		await expect(page).toHaveURL(new RegExp(SIGNIN_URL));
		await expect(page.getByRole("heading", { name: /sign in to your account/i })).toBeVisible();
	});

	test("should allow user to sign in with credentials and access protected page", async ({
		page,
	}) => {
		await page.goto(SIGNIN_URL);

		await page.getByLabel(/email/i).fill(TEST_USER_EMAIL);
		await page.getByLabel(/password/i).fill(TEST_USER_PASSWORD);

		await page.getByRole("button", { name: /^sign in$/i }).click();

		await expect(page).toHaveURL(PROTECTED_PAGE_URL);
		await expect(page.getByRole("heading", { name: /welcome/i })).toBeVisible();

		// Look for email in the "Your Profile" section specifically
		await expect(
			page.getByText("Your Profile").locator("..").getByText(TEST_USER_EMAIL)
		).toBeVisible();
	});

	test.skip("should allow signed-in user to sign out", async ({ page }) => {
		await page.goto(SIGNIN_URL);
		await page.getByLabel(/email/i).fill(TEST_USER_EMAIL);
		await page.getByLabel(/password/i).fill(TEST_USER_PASSWORD);
		await page.getByRole("button", { name: /^sign in$/i }).click();
		await expect(page).toHaveURL(PROTECTED_PAGE_URL);

		// Ensure the sign-out button is fully loaded and interactive
		const signOutButton = page.getByRole("button", { name: /sign out/i });
		await expect(signOutButton).toBeVisible();
		await expect(signOutButton).toBeEnabled();

		// Use force click to ensure it's triggered (bypasses actionability checks)
		await signOutButton.click({ force: true });

		// Wait for navigation with increased timeout
		await page.waitForURL(new RegExp(SIGNIN_URL), { timeout: 10000 });

		// Verify we're on the sign-in page
		await expect(page.getByRole("heading", { name: /sign in to your account/i })).toBeVisible();

		// Verify we can't access protected page without signing in again
		await page.goto(PROTECTED_PAGE_URL);
		await expect(page).toHaveURL(new RegExp(SIGNIN_URL));
	});

	// --- OAuth Provider Test (Example: GitHub) ---
	// Fully automating OAuth provider flows in E2E tests is complex due to:
	// 1. Handling external provider UIs and multi-factor authentication.
	// 2. Needing live credentials for the OAuth provider, which shouldn't be in version control.
	//
	// Common strategies:
	// - Mocking the OAuth provider: Requires a mock OAuth server that your app can be configured to use during tests.
	// - Using test accounts and carefully scripting interactions (can be brittle).
	// - Storing session state: If possible, sign in once (manually or via a separate script using provider APIs if available for test accounts)
	//   and then load the session state (e.g., cookies) into your Playwright browser context for subsequent tests.
	//   NextAuth.js uses HTTP-only cookies for sessions, which Playwright can manage.

	// test.skip("should allow user to sign in with GitHub (OAuth)", async ({ page, context }) => {
	// 	 await page.goto(SIGNIN_URL);
	// 	 await page.getByRole("button", { name: /sign in with github/i }).click();
	//
	// 	 // --- At this point, Playwright would be redirected to GitHub ---
	// 	 // 1. Wait for GitHub's login page to load
	// 	 await expect(page).toHaveURL(/github.com\/login/);
	//
	// 	 // 2. Fill in GitHub credentials (requires environment variables for safety)
	// 	 //    const GITHUB_USER = process.env.TEST_GITHUB_USER;
	// 	 //    const GITHUB_PASSWORD = process.env.TEST_GITHUB_PASSWORD;
	// 	 //    if (!GITHUB_USER || !GITHUB_PASSWORD) {
	// 	 //      test.skip("GitHub test credentials not set. Skipping OAuth test.");
	// 	 //      return;
	// 	 //    }
	// 	 //    await page.getByLabel("Username or email address").fill(GITHUB_USER);
	// 	 //    await page.getByLabel("Password").fill(GITHUB_PASSWORD);
	// 	 //    await page.getByRole("button", { name: "Sign in" }).click();
	//
	// 	 // 3. Handle potential 2FA/device verification on GitHub's side (very complex to automate).
	//
	// 	 // 4. Wait for GitHub to authorize and redirect back to your app's callback URL.
	// 	 //    This will create a new Page object in Playwright if it opens a new tab/window, or navigate the current page.
	// 	 //    You might need to handle popups if the OAuth flow uses them.
	// 	 //    const [newPage] = await Promise.all([
	// 	 //      context.waitForEvent("page"), // if callback opens in new tab
	// 	 //      page.getByRole("button", { name: /authorize/i }).click() // Example authorize button
	// 	 //    ]);
	// 	 //    await newPage.waitForLoadState();
	//
	// 	 // 5. Expect redirection to the protected page within your application.
	// 	 //    await expect(newPage).toHaveURL(PROTECTED_PAGE_URL);
	// 	 //    await expect(newPage.getByRole("heading", { name: /dashboard/i })).toBeVisible();
	// 	 //    await expect(newPage.getByText(GITHUB_USER)).toBeVisible(); // Or other identifier
	// });
});
