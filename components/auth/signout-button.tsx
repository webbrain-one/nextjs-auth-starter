import { signOut } from "@/lib/auth";
import { FiLogOut } from "react-icons/fi";

type SignOutProps = {
	/** Optional className for custom styling */
	className?: string;
};

export function SignOut({ className = "" }: SignOutProps) {
	return (
		<form
			action={async () => {
				"use server";
				await signOut();
			}}
			className={className}
		>
			<button
				type="submit"
				className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
			>
				<FiLogOut className="w-4 h-4" />
				<span>Sign Out</span>
			</button>
		</form>
	);
}
