import type { Session } from "next-auth";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "./lib/auth";

// Define allowed origins - adjust ports for localhost if necessary during development
const BASE_DOMAIN = "quasar.nexus";
const ALLOWED_PROTOCOLS = ["https://"]; // Enforce HTTPS for production domains
const DEVELOPMENT_LOCALHOST_ORIGINS = [
	"http://localhost:3000", // Common Next.js dev port
	"http://localhost:3001", // Common alternative/frontend dev port
	// Add any other localhost ports your various frontends might use during development
];

function isOriginAllowed(origin: string | null): string | false {
	if (!origin) {
		return false;
	}

	try {
		const url = new URL(origin);
		// Allow localhost for development
		if (process.env.NODE_ENV === "development") {
			if (DEVELOPMENT_LOCALHOST_ORIGINS.includes(origin)) {
				return origin;
			}
		}

		// Check for quasar.nexus and its subdomains over HTTPS
		if (
			ALLOWED_PROTOCOLS.includes(url.protocol) &&
			(url.hostname === BASE_DOMAIN || url.hostname.endsWith(`.${BASE_DOMAIN}`))
		) {
			return origin;
		}
	} catch (e) {
		// Invalid origin URL
		return false;
	}

	return false;
}

// NextAuth.js augments the NextRequest object with an `auth` property.
interface NextAuthRequest extends NextRequest {
	auth: Session | null;
}

// Main middleware function that incorporates NextAuth and CORS
export default auth((req: NextAuthRequest) => {
	const requestOrigin = req.headers.get("origin");
	const allowedOrigin = isOriginAllowed(requestOrigin);

	// Handle Preflight (OPTIONS) requests for API routes
	if (req.method === "OPTIONS" && req.url.includes("/api/")) {
		if (allowedOrigin) {
			return new NextResponse(null, {
				status: 204, // No Content for preflight
				headers: {
					"Access-Control-Allow-Origin": allowedOrigin,
					"Access-Control-Allow-Credentials": "true",
					"Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
					"Access-Control-Allow-Headers":
						"Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version",
					"Access-Control-Max-Age": "86400", // Cache preflight for 1 day
				},
			});
		}
		// Origin not allowed for preflight, but still return 204 as per CORS spec for OPTIONS
		return new NextResponse(null, { status: 204 });
	}

	// For actual requests, NextAuth.js `auth` wrapper handles authentication.
	// The response from `NextResponse.next()` will be used as the base for modification.
	const response = NextResponse.next({
		request: {
			headers: new Headers(req.headers), // Pass along request headers
		},
	});

	// If the request is for an API route and origin is allowed, add CORS headers.
	if (req.url.includes("/api/") && allowedOrigin) {
		response.headers.set("Access-Control-Allow-Origin", allowedOrigin);
		response.headers.set("Access-Control-Allow-Credentials", "true");
		response.headers.append("Vary", "Origin"); // Important for caching
	}

	// Custom debug headers
	response.headers.set("x-auth-status", req.auth ? "authenticated" : "unauthenticated");
	response.headers.set("x-cors-status", allowedOrigin ? "allowed" : "not-allowed");

	return response; // Return the potentially modified response
});

export const config = {
	matcher: [
		/*
		 * Match all request paths except for the ones starting with:
		 * - _next/static (static files)
		 * - _next/image (image optimization files)
		 * - favicon.ico (favicon file)
		 * - images/ (public images)
		 * - api/auth (NextAuth.js routes - let NextAuth handle these directly)
		 * This ensures that all API routes and pages are processed by the middleware.
		 */
		"/((?!_next/static|_next/image|favicon.ico|images|api/auth).*)",
	],
};
