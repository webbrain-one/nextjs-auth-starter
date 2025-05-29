import "@/styles/globals.css";
import type { ReactNode } from "react";
import Providers from "./Providers";

export default function RootLayout({
	children,
}: {
	children: ReactNode;
}) {
	return (
		<html lang="en">
			<body className="bg-gray-50 min-h-screen">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
