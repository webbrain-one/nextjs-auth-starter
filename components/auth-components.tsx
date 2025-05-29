import { cn } from "@/lib/utils";
import { signIn, signOut } from "next-auth/react";
import { Button } from "./ui/button";

type SignInProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	provider?: string;
};

export function SignIn({ provider, ...props }: SignInProps) {
	return (
		<form
			onSubmit={async (e) => {
				e.preventDefault();
				await signIn(provider);
			}}
		>
			<Button {...props}>Sign In</Button>
		</form>
	);
}

export function SignOut() {
	return (
		<form
			onSubmit={async (e) => {
				e.preventDefault();
				await signOut();
			}}
			className="w-full"
		>
			<Button variant="ghost" className="w-full p-0">
				Sign Out
			</Button>
		</form>
	);
}
