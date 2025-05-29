"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function VerifiedContent() {
	const searchParams = useSearchParams();
	const alreadyVerified = searchParams.get("already") === "true";

	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neural-dark-light/15 via-neural-dark to-neural-dark p-4">
			<div className="w-full max-w-md bg-slate-900 bg-opacity-40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
				<div className="text-center">
					<div className="mb-6">
						<div className="mx-auto w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4">
							<svg
								className="w-8 h-8 text-white"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Success checkmark</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M5 13l4 4L19 7"
								/>
							</svg>
						</div>
						<h1 className="text-2xl font-bold text-white mb-2">
							{alreadyVerified ? "Already Verified!" : "Email Verified!"}
						</h1>
						<p className="text-gray-300">
							{alreadyVerified
								? "Your email was already verified. You can sign in to your account."
								: "Thank you for verifying your email address. Your account is now active."}
						</p>
					</div>

					<div className="space-y-4">
						<Link
							href="/signin"
							className="w-full py-3 rounded-xl text-center text-white bg-gradient-to-r from-quantum-cyan to-neural-indigo hover:from-quantum-cyan/90 hover:to-neural-indigo/90 transition-all block"
						>
							Sign In to Your Account
						</Link>
						<Link
							href="/dashboard"
							className="w-full py-3 rounded-xl text-center text-gray-300 border border-gray-700 hover:bg-gray-800 transition-colors block"
						>
							Go to Dashboard
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}

export default function VerifiedPage() {
	return (
		<Suspense
			fallback={
				<div className="min-h-screen flex items-center justify-center">
					<div className="text-white">Loading...</div>
				</div>
			}
		>
			<VerifiedContent />
		</Suspense>
	);
}
