"use client";

import { Suspense } from "react";
import EnhancedSignUp from "./EnhancedSignUp";

export default function Page() {
	return (
		<Suspense
			fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}
		>
			<EnhancedSignUp />
		</Suspense>
	);
}
