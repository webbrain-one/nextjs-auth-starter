import { signinAction } from "@/app/signin/action";
import { signIn } from "@/lib/auth";
import { FaGithub, FaGoogle, FaMicrosoft } from "react-icons/fa";

type SignInProps = {
	/** OAuth provider key (e.g. "github", "google"). */
	provider?: string;
	/** Where to redirect after auth. */
	redirectTo?: string;
};

const providerIcons = {
	github: FaGithub,
	google: FaGoogle,
	"microsoft-entra-id": FaMicrosoft,
};

const providerColors = {
	github: "hover:bg-gray-800 bg-gray-700",
	google: "hover:bg-red-600 bg-red-500",
	"microsoft-entra-id": "hover:bg-blue-600 bg-blue-500",
};

const providerNames = {
	github: "GitHub",
	google: "Google",
	"microsoft-entra-id": "Microsoft",
};

/** Unified, provider-aware sign-in button. */
type SignInAction = (provider?: string, redirectTo?: string) => Promise<void>;

export function SignIn({
	provider,
	redirectTo = "/dashboard",
	signInAction,
}: SignInProps & { signInAction?: SignInAction }) {
	const Icon = provider ? providerIcons[provider as keyof typeof providerIcons] : null;
	const color = provider
		? providerColors[provider as keyof typeof providerColors]
		: "hover:bg-gray-700 bg-gray-600";
	const name = provider ? providerNames[provider as keyof typeof providerNames] : "Sign in";

	// Import the server action
	const action = signInAction || signinAction;

	return (
		<form
			action={async () => {
				await action(provider, redirectTo);
			}}
			className="w-full"
		>
			<button
				type="submit"
				className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white ${color} rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md`}
			>
				{Icon && <Icon className="w-5 h-5" />}
				<span>Sign in with {name}</span>
			</button>
		</form>
	);
}
