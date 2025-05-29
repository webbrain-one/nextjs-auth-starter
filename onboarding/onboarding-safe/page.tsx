import Link from "next/link";
import React from "react";

/**
 * Onboarding Safe Page
 * This page is shown when an authentication or redirect loop is detected.
 * It is public and requires no authentication.
 */
export default function OnboardingSafePage() {
	return (
		<div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-850 to-gray-900 p-6">
			<div className="max-w-lg w-full bg-white/10 rounded-xl shadow-xl p-8 text-center backdrop-blur-md border border-white/10">
				<h1 className="text-3xl font-bold mb-4 text-white">🛑 Authentication Loop Detected</h1>
				<p className="text-gray-200 mb-6">
					We detected an issue with your sign-in process that could cause an infinite redirect loop.
					<br />
					For your safety, you have been redirected here.
				</p>
				<div className="mb-6">
					<Link href="/sign-in" passHref legacyBehavior>
						<a
							href="/sign-in"
							className="inline-block px-6 py-3 bg-gradient-to-r from-quantum-cyan-500 to-neural-indigo-500 text-white font-semibold rounded-lg shadow-md hover:from-quantum-cyan-400 hover:to-neural-indigo-400 transition-all duration-300"
						>
							Try Signing In Again
						</a>
					</Link>
				</div>
				<div className="mb-2">
					<span className="text-gray-400">Still having trouble?</span>
				</div>
				<Link href="mailto:support@quasar.nexus" passHref legacyBehavior>
					<a href="mailto:support@quasar.nexus" className="text-quantum-cyan-400 hover:underline">
						Contact Support
					</a>
				</Link>
			</div>
			<div className="mt-8 text-gray-500 text-xs text-center">
				<p>
					If you believe this is a mistake, please let our team know. Thank you for your patience!
				</p>
			</div>
		</div>
	);
}
