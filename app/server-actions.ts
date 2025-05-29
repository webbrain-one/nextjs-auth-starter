"use server";
import { signIn } from "@/lib/auth";

/**
 * Server action for OAuth sign-in. Used by the SignIn client component.
 * @param provider OAuth provider key (e.g. "github", "google", "microsoft-entra-id")
 * @param redirectTo Where to redirect after authentication
 */
export async function signInAction(provider?: string, redirectTo = "/dashboard") {
	if (provider) {
		await signIn(provider, { redirectTo });
	} else {
		await signIn();
	}
}
