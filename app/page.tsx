"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Root route:
 *   • Authenticated users → /dashboard
 *   • Guests → /signin
 */
export default function Home() {
	const { data: session, status } = useSession();
	const router = useRouter();

	useEffect(() => {
		if (status === "loading") return;
		router.replace(session ? "/dashboard" : "/signin");
	}, [session, status, router]);

	return <div className="min-h-screen flex items-center justify-center text-white">Loading…</div>;
}
