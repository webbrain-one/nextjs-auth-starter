import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "./__tests__/e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: "html",
	use: {
		baseURL: "http://localhost:3000",
		trace: "on-first-retry",
	},
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},
	],
	webServer: {
		command: "pnpm dev",
		url: "http://localhost:3000",
		reuseExistingServer: !process.env.CI,
		timeout: 120 * 1000,
		env: {
			// Set required NextAuth environment variables for testing
			NEXTAUTH_URL: "http://localhost:3000",
			NEXTAUTH_SECRET: "test-secret-for-playwright-e2e-testing",
			AUTH_SECRET: "test-secret-for-playwright-e2e-testing",
			NODE_ENV: "development",
			PLAYWRIGHT_TEST: "true", // Enable test mode
			DATABASE_URL: "file:./test.db", // SQLite database for testing
		},
	},
});
