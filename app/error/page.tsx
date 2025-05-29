"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ErrorDisplay() {
	const searchParams = useSearchParams();
	const error = searchParams.get("error");

	let errorMessage = "An authentication error occurred";
	let errorDetails = "";

	switch (error) {
		case "CredentialsSignin":
			errorMessage = "Invalid email or password. Please try again.";
			break;
		case "OAuthAccountNotLinked":
			errorMessage = "To confirm your identity, sign in with the same account you used originally.";
			break;
		case "EmailSignin":
			errorMessage = "The email could not be sent. Please try again later.";
			break;
		case "SessionRequired":
			errorMessage = "Please sign in to access this page.";
			break;
		case "AccessDenied":
			errorMessage = "You do not have permission to access this resource.";
			break;
		case "Configuration":
			errorMessage = "There was a problem with the server configuration.";
			errorDetails =
				"This usually happens when environment variables for authentication providers are missing or incorrect. Check that your OAuth credentials are properly configured in the environment variables.";
			break;
		default:
			errorMessage = `Authentication error: ${error || "Unknown error"}`;
	}

	return (
		<div className="w-full max-w-md bg-slate-900 bg-opacity-40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
			<h1 className="text-2xl font-bold text-white mb-4">Authentication Error</h1>
			<div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200">
				<p className="font-semibold">{errorMessage}</p>
				{errorDetails && <p className="mt-2 text-sm text-red-200/80">{errorDetails}</p>}
			</div>
			<div className="flex flex-col space-y-4">
				<Link
					href="/signin"
					className="w-full py-3 rounded-xl text-center text-white bg-gradient-to-r from-quantum-cyan to-neural-indigo hover:from-quantum-cyan/90 hover:to-neural-indigo/90 transition-all"
				>
					Back to Sign In
				</Link>
				<Link
					href="/"
					className="w-full py-3 rounded-xl text-center text-gray-300 border border-gray-700 hover:bg-gray-800 transition-colors"
				>
					Return to Home
				</Link>
			</div>
		</div>
	);
}

export default function ErrorPage() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neural-dark-light/15 via-neural-dark to-neural-dark p-4">
			<Suspense fallback={<div>Loading error details...</div>}>
				<ErrorDisplay />
			</Suspense>
		</div>
	);
}
