"use server";

import { signIn } from "@/lib/auth";

/**
 * Server action for signing in with a provider and redirecting.
 * @param provider OAuth provider key (e.g. "github", "google").
 * @param redirectTo Where to redirect after auth.
 */
export async function signinAction(provider?: string, redirectTo = "/dashboard") {
	// You may want to add validation or logging here
	await signIn(provider, { redirectTo });
}
