"use client";

import { motion } from "framer-motion";
import type { Session } from "next-auth";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export interface DashboardClientProps {
	session: Session;
}

interface ServiceCardProps {
	title: string;
	description: string;
	url: string;
	icon: ReactNode;
}

function ServiceCard({ title, description, url, icon }: ServiceCardProps) {
	return (
		<Link href={url} className="block">
			<motion.div
				whileHover={{ scale: 1.03 }}
				whileTap={{ scale: 0.98 }}
				className="h-full rounded-xl bg-gray-700 p-4 hover:bg-gray-600 transition-colors cursor-pointer border border-gray-600 hover:border-quantum-cyan"
			>
				<div className="mb-2 text-3xl">{icon}</div>
				<h3 className="mb-1 text-lg font-semibold">{title}</h3>
				<p className="text-sm text-gray-300">{description}</p>
			</motion.div>
		</Link>
	);
}

function DashboardClient({ session }: DashboardClientProps) {
	const router = useRouter();

	const handleSignOut = async () => {
		try {
			await signOut({ callbackUrl: "/signin" });
		} catch (error) {
			console.error("Sign out error:", error);
			router.push("/signin");
		}
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
			<div className="container mx-auto px-4 py-8">
				<div className="mb-8 flex items-center justify-between">
					<Link
						href="https://quasar.nexus"
						className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-quantum-cyan to-neural-indigo hover:from-quantum-cyan hover:to-purple-400 transition-all duration-200 cursor-pointer"
					>
						QUASAR NEXUS
					</Link>
					<button
						type="button"
						onClick={handleSignOut}
						className="rounded-lg bg-gray-700 px-4 py-2 hover:bg-gray-600 transition-colors"
					>
						Sign Out
					</button>
				</div>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
					className="rounded-2xl bg-gray-800 bg-opacity-50 p-8 backdrop-blur-lg shadow-xl border border-gray-700"
				>
					<h1 className="mb-6 text-2xl font-bold">Welcome, {session?.user?.name || "User"}!</h1>
					<div className="mb-6">
						<h2 className="mb-3 text-xl font-semibold">Your Profile</h2>
						<div className="rounded-xl bg-gray-700 bg-opacity-50 p-4">
							<div className="mb-2">
								<span className="font-semibold">Email:</span> {session?.user?.email}
							</div>
							<div className="mb-2">
								<span className="font-semibold">Role:</span> {session?.user?.role ?? "User"}
							</div>
							<div>
								<span className="font-semibold">User ID:</span> {session?.user?.id}
							</div>
						</div>
					</div>

					<div className="mb-6">
						<h2 className="mb-3 text-xl font-semibold">Quasar Nexus Services</h2>
						<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
							<ServiceCard
								title="Atlas"
								description="Navigate the Quasar ecosystem"
								url="https://atlas.quasar.nexus"
								icon={
									<span role="img" aria-label="atlas">
										🌐
									</span>
								}
							/>
							<ServiceCard
								title="Quantum"
								description="Access quantum computing resources"
								url="#"
								icon={
									<span role="img" aria-label="quantum">
										⚛️
									</span>
								}
							/>
							<ServiceCard
								title="Nexus"
								description="Connect with the community"
								url="#"
								icon={
									<span role="img" aria-label="nexus">
										🔗
									</span>
								}
							/>
						</div>
					</div>

					<div>
						<h2 className="mb-3 text-xl font-semibold">Session Information</h2>
						<div className="rounded-xl bg-gray-700 bg-opacity-50 p-4 overflow-auto">
							<pre className="text-xs text-gray-300">{JSON.stringify(session, null, 2)}</pre>
						</div>
					</div>
				</motion.div>
			</div>
		</div>
	);
}

export default DashboardClient;
