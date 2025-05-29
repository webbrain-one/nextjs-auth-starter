"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	useEffect(() => {
		// Log the error to your error reporting service
		console.error("Authentication error:", error);
	}, [error]);

	return (
		<div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col items-center justify-center p-4">
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="max-w-md w-full bg-gray-800 bg-opacity-50 backdrop-blur-xl p-8 rounded-2xl border border-gray-700 shadow-2xl"
			>
				<div className="text-center">
					<h1 className="text-2xl font-bold text-white mb-4">Authentication Error</h1>
					<p className="text-gray-300 mb-6">
						We encountered an issue while trying to authenticate. This might be due to network
						connectivity, service availability, or missing OAuth provider credentials (such as
						Google or GitHub). Please contact support if the issue persists.
					</p>
					<div className="space-y-4">
						<button
							type="button"
							onClick={reset}
							className="w-full px-4 py-2 bg-quantum-cyan hover:bg-quantum-cyan/90 text-white rounded-lg transition-colors"
						>
							Try Again
						</button>
						{/* Redirect to main root domain to avoid error loop */}
						<Link
							href="https://quasar.nexus/"
							className="block w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-center"
						>
							Return Home
						</Link>
					</div>
				</div>
			</motion.div>
		</div>
	);
}
