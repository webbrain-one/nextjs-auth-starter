import { motion } from "framer-motion";
import type React from "react";

/**
 * A reusable animated background component for auth pages
 * This creates a premium atmosphere with flowing gradient orbs
 */
const AuthBackground: React.FC = () => {
	return (
		<div className="absolute inset-0 -z-10 overflow-hidden">
			{/* Large blurred circles */}
			<motion.div
				initial={{ opacity: 0, scale: 0.8 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 1.5, ease: "easeOut" }}
				style={{
					position: "absolute",
					top: "-20%",
					left: "-10%",
					width: "500px",
					height: "500px",
					borderRadius: "50%",
					background:
						"radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0) 70%)", // Indigo blur
					filter: "blur(80px)",
				}}
			/>
			<motion.div
				initial={{ opacity: 0, scale: 0.8 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 1.8, delay: 0.2, ease: "easeOut" }}
				style={{
					position: "absolute",
					bottom: "-15%",
					right: "-15%",
					width: "450px",
					height: "450px",
					borderRadius: "50%",
					background:
						"radial-gradient(circle, rgba(34, 211, 238, 0.15) 0%, rgba(34, 211, 238, 0) 70%)", // Cyan blur
					filter: "blur(70px)",
				}}
			/>

			{/* Smaller, faster moving elements (optional) */}
			<motion.div
				animate={{
					x: [0, 30, -20, 0],
					y: [0, -40, 20, 0],
					scale: [1, 1.05, 0.95, 1],
					rotate: [0, 5, -5, 0],
				}}
				transition={{
					duration: 20,
					repeat: Number.POSITIVE_INFINITY,
					ease: "linear",
				}}
				style={{
					position: "absolute",
					top: "30%",
					right: "20%",
					width: "80px",
					height: "80px",
					borderRadius: "50%",
					background: "rgba(236, 72, 153, 0.3)", // Pinkish accent
					filter: "blur(25px)",
				}}
			/>
			<motion.div
				animate={{
					x: [0, -25, 15, 0],
					y: [0, 20, -30, 0],
					scale: [1, 0.9, 1.1, 1],
					rotate: [0, -6, 6, 0],
				}}
				transition={{
					duration: 25,
					repeat: Number.POSITIVE_INFINITY,
					ease: "linear",
					delay: 5, // Stagger animation
				}}
				style={{
					position: "absolute",
					bottom: "40%",
					left: "25%",
					width: "60px",
					height: "60px",
					borderRadius: "50%",
					background: "rgba(167, 139, 250, 0.3)", // Violet accent
					filter: "blur(20px)",
				}}
			/>
		</div>
	);
};

export default AuthBackground;
