"use client";

import { FluidButton } from "@/components/ui/FluidButton";
import { TermsCheckbox } from "@/components/ui/TermsCheckbox";
import { motion } from "framer-motion";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FaGithub, FaGoogle, FaMicrosoft } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

// OAuth Provider Data - for easier mapping and styling
const oauthProviders = [
	{
		id: "google",
		name: "Google",
		icon: FaGoogle,
		className: "bg-white hover:bg-gray-100 text-gray-800 ring-1 ring-gray-300 hover:shadow-md",
		iconClassName: "text-[#EA4335]",
	},
	{
		id: "github",
		name: "GitHub",
		icon: FaGithub,
		className: "bg-gray-800 hover:bg-gray-700 text-white ring-1 ring-gray-600 hover:shadow-md",
		iconClassName: "text-white",
	},
	{
		id: "azure-ad",
		name: "Microsoft",
		icon: FaMicrosoft,
		className: "bg-white hover:bg-gray-100 text-gray-800 ring-1 ring-gray-300 hover:shadow-md",
		iconClassName: "text-[#0078D4]",
	},
	// Example for a Resend/Email button if added later, could be styled differently
	// {
	//   id: "resend",
	//   name: "Email",
	//   icon: MdEmail,
	//   className: "bg-gray-700 hover:bg-gray-600 text-white",
	//   iconClassName: "text-white"
	// }
];

const EnhancedSignUp = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const callbackUrl = searchParams.get("callbackUrl") || "/onboarding";
	const initialError = searchParams.get("error");

	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [acceptedTerms, setAcceptedTerms] = useState(false);
	const [termsError, setTermsError] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [formError, setFormError] = useState<string | null>(null);

	useEffect(() => {
		if (initialError) {
			setFormError(getFriendlyErrorMessage(initialError));
		}
	}, [initialError]);

	const getFriendlyErrorMessage = (errorCode: string): string => {
		switch (errorCode) {
			case "EmailExists":
				return "This email address is already registered. Please try signing in.";
			case "OAuthSignUpFailed":
				return "Sign up with the selected provider failed. Please try again or use another method.";
			default:
				return "An unexpected error occurred during sign up. Please try again.";
		}
	};

	const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (!acceptedTerms) {
			setTermsError(true);
			// Scroll to the terms checkbox
			document
				.getElementById("terms-section")
				?.scrollIntoView({ behavior: "smooth", block: "center" });
			return;
		}

		setTermsError(false);

		setIsLoading(true);
		let registrationError: string | null = null;

		try {
			// Register user - this call should be adapted to your API
			const response = await fetch("/api/auth/register", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					name,
					email,
					password,
					acceptedTerms,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				registrationError = data.message || "Registration failed";
				throw new Error(registrationError ?? "Registration failed"); // Ensure always a string
			}

			// Sign in the user after successful registration
			await signIn("credentials", {
				email,
				password,
				callbackUrl,
			});
		} catch (error: unknown) {
			console.error("Sign up process error:", error);
			setIsLoading(false);
			// Prefer the backend error if available, otherwise fallback
			const messageToDisplay =
				registrationError ||
				(error instanceof Error ? error.message : "An unexpected error occurred.");
			setFormError(messageToDisplay);
			// Optionally update the URL for error code (for deep linking or analytics)
			router.push(`/signup?error=${encodeURIComponent(messageToDisplay)}`);
		}
	};

	/**
	 * Handle OAuth sign-up/sign-in process with any provider
	 * @param provider - The OAuth provider ID (google, github, azure-ad)
	 */
	const handleOAuthSignUp = async (provider: string) => {
		setIsLoading(true);
		setFormError(null);
		try {
			// In production, use redirect:true to let NextAuth handle the full OAuth flow
			// This will navigate away from this page to the provider's auth page
			await signIn(provider, {
				callbackUrl,
				redirect: true,
			});

			// Note: The code below won't execute if redirect is true
			// It's only for handling errors when redirect: false is used during development
		} catch (error) {
			console.error(`Error signing up with ${provider}:`, error);
			setIsLoading(false);
			router.push("/signup?error=OAuthSignUpFailed");
		}
	};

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

			{/* Main content */}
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
						<div className="mb-4">
							<h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-500 transition-transform duration-300 hover:scale-110 inline-block drop-shadow-[0_0_8px_rgba(120,210,255,0.6)] hover:drop-shadow-[0_0_12px_rgba(180,230,255,0.8)]">
								QUASAR Nexus
							</h1>
						</div>
						<h2
							className="mt-2 text-2xl text-white font-bold tracking-wide"
							data-component-name="EnhancedSignUp"
						>
							Create your account
						</h2>
						<p className="mt-2 text-sm text-neutral-300">
							Join Quasar Nexus to explore new frontiers.
						</p>
					</motion.div>
				</div>

				{/* Sign Up Form */}
				<div className="max-w-md w-full bg-slate-900/40 backdrop-blur-xl shadow-2xl rounded-3xl p-8 space-y-8 border border-gray-700/60">
					{/* OAuth Buttons Section - Uncomment when you have OAuth credentials configured */}
					{/* 
					<div className="space-y-4">
						{oauthProviders.map((provider) => (
							<button
								key={provider.id}
								type="button"
								onClick={() => handleOAuthSignUp(provider.id)}
								disabled={isLoading}
								className={`relative w-full flex items-center justify-center px-4 py-3 rounded-xl text-sm font-medium shadow-sm transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-quantum-cyan ${provider.className} ${
									isLoading ? "opacity-70 cursor-not-allowed" : "hover:shadow-md"
								}`}
								aria-label={`Continue with ${provider.name}`}
							>
								<provider.icon
									className={`w-5 h-5 mr-3 ${provider.iconClassName}`}
									aria-hidden="true"
								/>
								<span>Continue with {provider.name}</span>
							</button>
						))}
					</div>

					<div className="flex items-center my-8">
						<hr className="flex-grow border-gray-600" />
						<span className="mx-4 text-xs font-medium text-gray-400 uppercase">
							Or sign up with email
						</span>
						<hr className="flex-grow border-gray-600" />
					</div>
					*/}

					{formError && (
						<div className="mb-4 p-3 rounded-lg bg-red-500/20 text-red-200 text-sm">
							{formError}
						</div>
					)}

					{/* Email/Password Form */}
					<div className="space-y-4 mt-8">
						<div>
							<label
								htmlFor="name"
								className="block text-sm font-semibold text-white mb-1 tracking-wide"
							>
								Full Name
							</label>
							<input
								id="name"
								type="text"
								value={name}
								onChange={(e) => setName(e.target.value)}
								required
								className="w-full px-4 py-3 rounded-xl text-white bg-gray-800 border border-gray-700 focus:border-quantum-cyan focus:ring-1 focus:ring-quantum-cyan/30 focus:outline-none transition-all duration-300 hover:border-gray-500"
								placeholder="Full Name"
							/>
						</div>

						<div>
							<label
								htmlFor="email"
								className="block text-sm font-semibold text-white mb-1 tracking-wide"
							>
								Email Address
							</label>
							<input
								id="email"
								type="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
								className="w-full px-4 py-3 rounded-xl text-white bg-gray-800 border border-gray-700 focus:border-quantum-cyan focus:ring-1 focus:ring-quantum-cyan/30 focus:outline-none transition-all duration-300 hover:border-gray-500"
								placeholder="Enter Email Address"
							/>
						</div>

						<div>
							<label
								htmlFor="password"
								className="block text-sm font-semibold text-white mb-1 tracking-wide"
							>
								Password
							</label>
							<input
								id="password"
								type="password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								required
								className="w-full px-4 py-3 rounded-xl text-white bg-gray-800 border border-gray-700 focus:border-quantum-cyan focus:ring-1 focus:ring-quantum-cyan/30 focus:outline-none transition-all duration-300 hover:border-gray-500"
								placeholder="Enter Password"
							/>
							<p className="mt-1 text-xs text-white font-medium">
								Must be at least 8 characters with 1 uppercase, 1 number, and 1 special character
							</p>
						</div>

						{/* Terms and Privacy Policy Checkbox */}
						<div id="terms-section" className="mt-6">
							<TermsCheckbox
								checked={acceptedTerms}
								onChange={(checked) => {
									setAcceptedTerms(checked);
									if (checked) setTermsError(false);
								}}
							/>
							{termsError && (
								<p className="mt-2 text-sm text-red-500 animate-pulse">
									Please accept the Terms and Privacy Policy to continue
								</p>
							)}
						</div>

						{/* Create Account Button with Fluid Effect */}
						<div className="mt-6">
							<FluidButton
								type="submit"
								className="w-full py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-quantum-cyan to-neural-indigo shadow-lg shadow-quantum-cyan/30 hover:shadow-quantum-cyan/60 hover:scale-105 transition ring-1 ring-quantum-cyan/40 focus:outline-none focus:ring-2 focus:ring-quantum-cyan/80"
								rippleColor="rgba(34, 211, 238, 0.4)"
								rippleDuration={850}
							>
								<span className="flex items-center justify-center">Create Account</span>
							</FluidButton>
						</div>
					</div>
				</div>

				{/* Sign In link */}
				<div className="mt-6 text-center">
					<p className="text-neutral-200 font-medium text-base">
						Already have an account?{" "}
						<Link
							href="/signin"
							className="text-quantum-cyan hover:text-quantum-cyan-400 font-bold underline"
						>
							Sign In
						</Link>
					</p>
				</div>
			</motion.div>
		</div>
	);
};

export default EnhancedSignUp;
