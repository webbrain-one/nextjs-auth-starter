import { motion } from "framer-motion";
import type React from "react";
import type { ReactNode } from "react";

interface GlassCardProps {
	children: ReactNode;
	className?: string;
	style?: React.CSSProperties;
	glowAccent?: "quantum" | "neural" | "dual" | "none";
	initialAnimation?: boolean;
	animationDelay?: number;
}

/**
 * A reusable glassmorphic card component with optional glow effects
 * Used for premium UI elements across the auth flow
 */
const GlassCard = ({
	children,
	className = "",
	style = {},
	glowAccent = "dual",
	initialAnimation = true,
	animationDelay = 0.1,
}: GlassCardProps) => {
	// Determine the glow class based on the accent
	const getGlowClass = () => {
		switch (glowAccent) {
			case "quantum":
				return "from-quantum-cyan/20 to-quantum-cyan/5";
			case "neural":
				return "from-neural-indigo/20 to-neural-indigo/5";
			case "dual":
				return "from-quantum-cyan/20 to-neural-indigo/20";
			default:
				return "from-white/10 to-white/5";
		}
	};

	// Base styles that are always applied
	const baseClassName =
		"relative bg-slate-900 bg-opacity-40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden";

	return (
		<motion.div
			className={`${baseClassName} ${className}`}
			style={style}
			initial={initialAnimation ? { opacity: 0, y: 20 } : undefined}
			animate={initialAnimation ? { opacity: 1, y: 0 } : undefined}
			transition={initialAnimation ? { duration: 0.5, delay: animationDelay } : undefined}
		>
			{/* Glowing accent */}
			{glowAccent !== "none" && (
				<div className="absolute -inset-1">
					<div
						className={`absolute inset-0 bg-gradient-to-r ${getGlowClass()} blur-xl opacity-50`}
					/>
				</div>
			)}

			{/* Content */}
			<div className="relative">{children}</div>
		</motion.div>
	);
};

export default GlassCard;
