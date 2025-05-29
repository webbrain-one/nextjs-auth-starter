#!/usr/bin/env node

/**
 * Production Deployment Script
 *
 * This script helps deploy your authentication service to production with Supabase.
 * It handles the schema switching and database migration process.
 */

const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");

console.log("🚀 Starting production deployment process...\n");

// Quasar Auth Production Deployment Script
// As of 2025-05-27, only prisma/schema.prisma is used for all environments.
// This script checks env vars, generates Prisma client, and pushes schema to production DB.

// Step 1: Check required environment variables
console.log("🔍 Step 1: Checking environment variables...");
const requiredEnvVars = ["DATABASE_URL", "DIRECT_URL", "AUTH_SECRET"];
const missingVars = [];
for (const varName of requiredEnvVars) {
	if (!process.env[varName]) {
		missingVars.push(varName);
	}
}
if (missingVars.length > 0) {
	console.log("❌ Missing required environment variables:");
	for (const varName of missingVars) {
		console.log(`   - ${varName}`);
	}
	console.log("\n⚠️  Please add these to your Vercel environment variables before deploying.\n");
	process.exit(1);
} else {
	console.log("✅ All required environment variables are set\n");
}

// Step 2: Generate Prisma client
console.log("⚙️  Step 2: Generating Prisma client for production...");
try {
	execSync("npx prisma generate", { stdio: "inherit" });
	console.log("✅ Prisma client generated successfully\n");
} catch (error) {
	console.log("❌ Failed to generate Prisma client");
	console.log(error.message);
	process.exit(1);
}

// Step 3: Push schema to production database
console.log("🔗 Step 3: Pushing schema to production database...");
try {
	execSync("npx prisma db push --accept-data-loss", { stdio: "inherit" });
	console.log("✅ Database schema pushed successfully\n");
} catch (error) {
	console.log("❌ Database connection failed");
	console.log("This is normal if you haven't set up Supabase credentials yet.\n");
}

// Step 4: Print next steps
console.log("🎯 Step 4: Ready for deployment!");
console.log("Next steps:");
console.log("1. git add .");
console.log('2. git commit -m "Configure for production deployment"');
console.log("3. git push (this will trigger Vercel deployment)");
console.log("4. Add environment variables to Vercel dashboard");
console.log("\n🎉 Production deployment script completed!");
