"use client";

import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const SignInPageComponent = dynamic(() => import("@/components/auth/SignInPage"), { ssr: false });

function LoadingSpinner() {
	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center"
		>
			<div className="flex flex-col items-center space-y-4">
				<div className="w-12 h-12 border-4 border-quantum-cyan border-t-transparent rounded-full animate-spin" />
				<div className="text-white text-lg">Loading...</div>
			</div>
		</motion.div>
	);
}

export default function SignInPage() {
	const { data: session, status } = useSession();
	const router = useRouter();

	useEffect(() => {
		if (status === "loading") return;
		if (session) router.replace("/dashboard");
	}, [session, status, router]);

	if (status === "loading") {
		return null;
	}

	return <SignInPageComponent />;
}
