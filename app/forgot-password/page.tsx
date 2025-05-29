"use client";

import { FluidButton } from "@/components/ui/FluidButton";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
	const [email, setEmail] = useState("");
	const [submitted, setSubmitted] = useState(false);
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setError("");
		// Simulate API call
		setTimeout(() => {
			setIsLoading(false);
			setSubmitted(true);
		}, 1200);
	};

	return (
		<div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-pink-50 via-white to-violet-100 p-4 md:p-8">
			<motion.div
				initial={{ opacity: 0, scale: 0.5 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 0.8, ease: "easeOut" }}
				style={{
					position: "absolute",
					top: "15%",
					right: "10%",
					width: "180px",
					height: "180px",
					borderRadius: "50%",
					background: "linear-gradient(to right, #ec4899, #d946ef)",
					filter: "blur(55px)",
					zIndex: 0,
				}}
			/>
			<motion.div
				initial={{ opacity: 0, scale: 0.5 }}
				animate={{ opacity: 1, scale: 1.1 }}
				transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
				style={{
					position: "absolute",
					bottom: "20%",
					left: "12%",
					width: "160px",
					height: "160px",
					borderRadius: "50%",
					background: "linear-gradient(to right, #a78bfa, #8b5cf6)",
					filter: "blur(50px)",
					zIndex: 0,
				}}
			/>
			<div className="relative z-10 w-full max-w-md">
				<div className="text-center mb-8">
					<h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-quantum-cyan to-neural-indigo mb-2">
						Forgot Password
					</h1>
					<p className="text-gray-500">Enter your email and we'll send you a reset link.</p>
				</div>
				<div className="relative bg-slate-900 bg-opacity-60 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-glassmorphic overflow-hidden glassmorphic-card p-8">
					{submitted ? (
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 0.3 }}
							className="text-center text-green-400"
						>
							If your email is in our system, you'll receive a reset link shortly.
							<div className="mt-6">
								<Link
									href="/signin"
									className="text-quantum-cyan underline hover:text-quantum-cyan-400 transition-colors duration-200 glass-link font-medium"
								>
									Return to sign in
								</Link>
							</div>
						</motion.div>
					) : (
						<form onSubmit={handleSubmit} className="space-y-6">
							<div>
								<label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
									Email address
								</label>
								<input
									id="email"
									type="email"
									autoComplete="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
									className="w-full px-4 py-3 rounded-xl text-white bg-gray-800/60 border border-gray-700 focus:border-quantum-cyan focus:ring-1 focus:ring-quantum-cyan/50 focus:outline-none transition-all duration-300 hover:border-gray-500 shadow-neumorphic-inset"
									placeholder="you@example.com"
								/>
							</div>
							{error && <div className="text-red-400 text-xs text-center">{error}</div>}
							<FluidButton
								type="submit"
								className="w-full py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-quantum-cyan to-neural-indigo shadow-lg shadow-quantum-cyan/30 hover:shadow-quantum-cyan/60 hover:scale-105 transition ring-1 ring-quantum-cyan/40 focus:outline-none focus:ring-2 focus:ring-quantum-cyan/80 shadow-neumorphic"
								disabled={isLoading}
								rippleColor="rgba(34, 211, 238, 0.4)"
							>
								{isLoading ? (
									<span className="flex items-center justify-center">
										<div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
										Sending...
									</span>
								) : (
									"Send Reset Link"
								)}
							</FluidButton>
						</form>
					)}
				</div>
			</div>
		</div>
	);
}
