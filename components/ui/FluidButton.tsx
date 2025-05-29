import { useEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";

interface RippleProps {
	x: number;
	y: number;
	size: number;
	color: string;
	animationDuration: number;
	onAnimationEnd: () => void;
}

interface FluidButtonProps {
	children: ReactNode;
	onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
	className?: string;
	type?: "button" | "submit" | "reset";
	disabled?: boolean;
	rippleColor?: string;
	rippleDuration?: number;
}

const Ripple = ({ x, y, size, color, animationDuration, onAnimationEnd }: RippleProps) => {
	const rippleRef = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const element = rippleRef.current;
		if (element) {
			element.style.left = `${x}px`;
			element.style.top = `${y}px`;
			element.style.width = `${size}px`;
			element.style.height = `${size}px`;
			element.style.transform = "translate(-50%, -50%) scale(0)";
			element.style.backgroundColor = color;
			element.style.animationDuration = `${animationDuration}ms`;
		}
	}, [x, y, size, color, animationDuration]);

	return (
		<span
			ref={rippleRef}
			className="absolute rounded-full pointer-events-none animate-ripple-effect origin-center"
			onAnimationEnd={onAnimationEnd}
		/>
	);
};

export const FluidButton = ({
	children,
	onClick,
	className = "",
	type = "button",
	disabled = false,
	rippleColor = "rgba(34, 211, 238, 0.4)", // Default Quasar Cyan ripple
	rippleDuration = 850, // Duration of the ripple animation in ms
}: FluidButtonProps) => {
	const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number; size: number }>>(
		[]
	);
	const nextIdRef = useRef(0); // Used to generate unique IDs for ripples

	const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
		if (disabled) return;

		const button = e.currentTarget;
		const rect = button.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;
		// Make ripple size responsive to button size, ensuring it covers the button
		const size = Math.max(rect.width, rect.height) * 2.5;

		const id = nextIdRef.current++; // Get unique ID and increment for next time
		setRipples((prevRipples) => [...prevRipples, { id, x, y, size }]);

		if (onClick) onClick(e); // Call original onClick if provided
	};

	const removeRipple = (idToRemove: number) => {
		setRipples((prevRipples) => prevRipples.filter((ripple) => ripple.id !== idToRemove));
	};

	return (
		<button
			type={type}
			className={`relative overflow-hidden ${className}`}
			onClick={handleClick}
			disabled={disabled}
		>
			{ripples.map((ripple) => (
				<Ripple
					key={ripple.id}
					x={ripple.x}
					y={ripple.y}
					size={ripple.size}
					color={rippleColor}
					animationDuration={rippleDuration}
					onAnimationEnd={() => removeRipple(ripple.id)}
				/>
			))}
			{/* Ensure children are rendered on top of ripples */}
			<span className="relative z-10">{children}</span>
		</button>
	);
};
