import { motion } from "framer-motion";
import type React from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface QuantumButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: ReactNode;
	variant?: "primary" | "secondary" | "outline";
	size?: "sm" | "md" | "lg";
	loading?: boolean;
	icon?: ReactNode;
	fullWidth?: boolean;
	glowEffect?: boolean;
}

/**
 * A premium button component with advanced hover effects
 * Used for auth actions and other primary interactions
 */
const QuantumButton = ({
	children,
	variant = "primary",
	size = "md",
	loading = false,
	icon,
	fullWidth = false,
	glowEffect = true,
	className = "",
	...props
}: QuantumButtonProps) => {
	// Destructure specific props needed from the incoming `props` object
	const {
		type = "button", // Default to type="button"
		disabled,
		onClick,
	} = props;

	// Size classes
	const sizeClasses = {
		sm: "px-4 py-2 text-sm",
		md: "px-6 py-3 text-base",
		lg: "px-8 py-4 text-lg",
	};

	// Variant classes
	const variantClasses = {
		primary:
			"bg-gradient-to-r from-quantum-cyan to-neural-indigo hover:from-quantum-cyan/90 hover:to-neural-indigo/90 text-white",
		secondary:
			"bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 hover:border-gray-600",
		outline: "bg-transparent hover:bg-gray-800/30 text-gray-300 border border-gray-700",
	};

	// Width class
	const widthClass = fullWidth ? "w-full" : "";

	return (
		<motion.button
			className={`
        relative rounded-xl transition-all overflow-hidden
        flex items-center justify-center
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${widthClass}
        ${disabled ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}
        ${className}
      `}
			whileHover={{ scale: disabled ? 1 : 1.02 }}
			whileTap={{ scale: disabled ? 1 : 0.98 }}
			type={type}
			disabled={disabled}
			onClick={onClick}
		>
			{/* Glow effect on hover */}
			{glowEffect && variant === "primary" && (
				<span className="absolute inset-0 w-full h-full bg-gradient-to-r from-quantum-cyan to-neural-indigo opacity-0 group-hover:opacity-50 blur-xl transition-opacity" />
			)}

			{/* Button content */}
			<span className="relative flex items-center justify-center">
				{loading ? (
					<div className="h-5 w-5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
				) : icon ? (
					<span className="mr-2">{icon}</span>
				) : null}
				{children}
			</span>
		</motion.button>
	);
};

export default QuantumButton;
