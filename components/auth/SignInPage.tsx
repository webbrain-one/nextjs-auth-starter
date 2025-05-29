"use client";

import { motion } from "framer-motion";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type React from "react";
import { Suspense, useState } from "react";
import { FaGithub, FaGoogle, FaMicrosoft } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { FluidButton } from "../ui/FluidButton";
import CustomLink from "../ui/custom-link";

function SignInContent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
	const error = searchParams.get("error");

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const handleSignIn = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		try {
			await signIn("credentials", {
				email,
				password,
				callbackUrl,
			});
		} catch (error) {
			setIsLoading(false);
			router.push("/signin?error=SignInFailed");
		}
	};

	// OAuth functionality commented out for now - credentials not configured
	// const handleOAuthSignIn = async (provider: string) => {
	// 	setIsLoading(true);
	// 	signIn(provider, { callbackUrl }).catch((error) => {
	// 		setIsLoading(false);
	// 		router.push("/signin?error=OAuthSignInFailed");
	// 	});
	// };

	return (
		<motion.div
			initial={{ opacity: 0, y: 50 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
			className="relative z-10 w-full max-w-md"
		>
			{/* Logo and branding */}
			<div className="text-center mb-6">
				<motion.div
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					<Link href="/" className="inline-block">
						<div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-quantum-cyan to-neural-indigo">
							QUASAR NEXUS
						</div>
					</Link>
					<h2 className="mt-2 text-xl text-gray-200">Sign in to your account</h2>
				</motion.div>
			</div>

			{/* Sign In Form Container */}
			<div className="relative bg-slate-900 bg-opacity-60 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-glassmorphic overflow-hidden glassmorphic-card">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5, delay: 0.1 }}
				>
					{/* Glowing accent */}
					<div className="absolute -inset-1">
						<div className="absolute inset-0 bg-gradient-to-r from-quantum-cyan/20 to-neural-indigo/20 blur-xl opacity-50" />
					</div>

					<div className="relative p-8">
						{error && (
							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ duration: 0.3 }}
								className="mb-4 p-3 rounded-lg bg-red-500/20 text-red-300 text-sm text-center"
							>
								{error}
							</motion.div>
						)}

						<form onSubmit={handleSignIn} className="space-y-6">
							<div>
								<label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
									Email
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
							<div>
								<label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
									Password
								</label>
								<input
									id="password"
									type="password"
									autoComplete="current-password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									required
									className="w-full px-4 py-3 rounded-xl text-white bg-gray-800/60 border border-gray-700 focus:border-quantum-cyan focus:ring-1 focus:ring-quantum-cyan/50 focus:outline-none transition-all duration-300 hover:border-gray-500 shadow-neumorphic-inset"
									placeholder="••••••••"
								/>
								<div className="flex justify-end mt-2">
									<Link
										href="/forgot-password"
										className="text-xs font-medium text-quantum-cyan underline hover:text-quantum-cyan-400 transition-colors duration-200 glass-link"
									>
										Forgot password?
									</Link>
								</div>
							</div>
							<FluidButton
								type="submit"
								className="relative mt-6 w-full py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-quantum-cyan to-neural-indigo shadow-lg shadow-quantum-cyan/30 hover:shadow-quantum-cyan/60 hover:scale-105 transition ring-1 ring-quantum-cyan/40 focus:outline-none focus:ring-2 focus:ring-quantum-cyan/80"
								disabled={isLoading}
								rippleColor="rgba(34, 211, 238, 0.4)"
							>
								<span className="flex items-center justify-center">
									{isLoading ? (
										<div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
									) : (
										<MdEmail className="mr-2" />
									)}
									{isLoading ? "Signing in..." : "Sign In"}
								</span>
							</FluidButton>
						</form>

						{/* OAuth Buttons - Commented out for now (credentials not configured) */}
						{/* 
						<div className="mt-8 space-y-3">
							<FluidButton
								type="button"
								className="w-full flex items-center justify-center gap-2 py-3 font-medium text-white bg-gray-700 hover:bg-gray-800 rounded-xl transition-colors duration-200"
								onClick={() => handleOAuthSignIn("github")}
								rippleColor="rgba(31, 41, 55, 0.4)"
							>
								<FaGithub className="w-5 h-5" />
								Sign in with GitHub
							</FluidButton>
							<FluidButton
								type="button"
								className="w-full flex items-center justify-center gap-2 py-3 font-medium text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors duration-200"
								onClick={() => handleOAuthSignIn("google")}
								rippleColor="rgba(239, 68, 68, 0.4)"
							>
								<FaGoogle className="w-5 h-5" />
								Sign in with Google
							</FluidButton>
							<FluidButton
								type="button"
								className="w-full flex items-center justify-center gap-2 py-3 font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-xl transition-colors duration-200"
								onClick={() => handleOAuthSignIn("microsoft-entra-id")}
								rippleColor="rgba(59, 130, 246, 0.4)"
							>
								<FaMicrosoft className="w-5 h-5" />
								Sign in with Microsoft
							</FluidButton>
						</div>
						*/}
					</div>
				</motion.div>
			</div>

			{/* Sign up link */}
			<div className="mt-6 text-center">
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.5, delay: 0.3 }}
				>
					<p className="text-gray-400">
						Don&apos;t have an account? <CustomLink href="/signup">Sign up</CustomLink>
					</p>
				</motion.div>
			</div>
		</motion.div>
	);
}

const SignInPage = () => {
	return (
		<div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-pink-50 via-white to-violet-100 p-4 md:p-8">
			{/* Background animations */}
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

			{/* Wrap the part using hooks in Suspense */}
			<Suspense fallback={<div>Loading...</div>}>
				<SignInContent />
			</Suspense>
		</div>
	);
};

export default SignInPage;
