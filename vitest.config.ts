import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [react()],
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./__tests__/setup/setup.ts"],
		include: ["**/*.{test,spec}.{ts,tsx}"],
	},
	resolve: {
		alias: {
			"@": resolve(__dirname, "./"),
			"@/lib/*": resolve(__dirname, "./lib/*"),
			"@/lib/database": resolve(__dirname, "./lib/database.ts"),
		},
	},
});
