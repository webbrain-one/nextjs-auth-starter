"use client";

import Link from "next/link";

export default function VerifyRequestPage() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neural-dark-light/15 via-neural-dark to-neural-dark p-4">
			<div className="w-full max-w-md bg-slate-900 bg-opacity-40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
				<h1 className="text-2xl font-bold text-white mb-4">Check Your Email</h1>
				<p className="text-gray-300 mb-6">
					A sign in link has been sent to your email address. Please check your inbox and click the
					link to continue.
				</p>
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
		</div>
	);
}
