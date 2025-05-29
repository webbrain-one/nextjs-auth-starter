"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";

interface StepProps {
	title: string;
	children: React.ReactNode;
	onNext?: () => void;
	onPrev?: () => void;
	isFirstStep?: boolean;
	isLastStep?: boolean;
}

const OnboardingStep: React.FC<StepProps> = ({
	title,
	children,
	onNext,
	onPrev,
	isFirstStep,
	isLastStep,
}) => {
	return (
		<motion.div
			initial={{ opacity: 0, x: 50 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -50 }}
			transition={{ duration: 0.3 }}
			className="w-full"
		>
			<h2 className="text-2xl font-semibold mb-6 text-gray-800">{title}</h2>
			<div className="mb-6">{children}</div>
			<div className="flex justify-between">
				{!isFirstStep && (
					<button
						type="button"
						onClick={onPrev}
						className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
					>
						Previous
					</button>
				)}
				<div className="flex-grow" /> {/* Spacer - Self-closing */}
				{isLastStep ? (
					<button
						type="button"
						onClick={onNext}
						className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700"
					>
						Finish
					</button>
				) : (
					<button
						type="button"
						onClick={onNext}
						className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700"
					>
						Next
					</button>
				)}
			</div>
		</motion.div>
	);
};

const OnboardingPage = () => {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [currentStep, setCurrentStep] = useState(0);
	const [userData, setUserData] = useState({
		name: "",
		company: "",
		role: "",
	});

	const handleContinue = () => {
		setIsLoading(true);
		router.push("/dashboard");
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setUserData((prev) => ({ ...prev, [name]: value }));
	};

	const steps = [
		{
			title: "Welcome! Tell us about yourself.",
			content: (
				<>
					<div className="mb-4">
						<label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
							Full Name
						</label>
						<input
							type="text"
							id="name"
							name="name"
							value={userData.name}
							onChange={handleInputChange}
							placeholder="e.g., Ada Lovelace"
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
						/>
					</div>
				</>
			),
		},
		{
			title: "Your Company Details",
			content: (
				<>
					<div className="mb-4">
						<label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
							Company Name
						</label>
						<input
							type="text"
							id="company"
							name="company"
							value={userData.company}
							onChange={handleInputChange}
							placeholder="e.g., Babbage Analytics"
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
						/>
					</div>
					<div className="mb-4">
						<label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
							Your Role
						</label>
						<input
							type="text"
							id="role"
							name="role"
							value={userData.role}
							onChange={handleInputChange}
							placeholder="e.g., Lead Analyst"
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
						/>
					</div>
				</>
			),
		},
	];

	const nextStep = () => {
		if (currentStep < steps.length - 1) {
			setCurrentStep(currentStep + 1);
		} else {
			console.log("Onboarding finished:", userData);
			handleContinue();
		}
	};

	const prevStep = () => {
		if (currentStep > 0) {
			setCurrentStep(currentStep - 1);
		}
	};

	return (
		<div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-100 p-4 md:p-8">
			{/* Background blobs */}
			<motion.div
				initial={{ opacity: 0, scale: 0.5 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ duration: 0.8, ease: "easeOut" }}
				style={{
					position: "absolute",
					top: "20%",
					left: "25%",
					width: "150px",
					height: "150px",
					borderRadius: "50%",
					background: "linear-gradient(to right, #34d399, #10b981)", // Emerald shades
					filter: "blur(50px)",
					zIndex: 0,
				}}
			/>
			<motion.div
				initial={{ opacity: 0, scale: 0.5 }}
				animate={{ opacity: 1, scale: 1.1 }}
				transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
				style={{
					position: "absolute",
					bottom: "25%",
					right: "30%",
					width: "130px",
					height: "130px",
					borderRadius: "50%",
					background: "linear-gradient(to right, #2dd4bf, #14b8a6)", // Teal shades
					filter: "blur(45px)",
					zIndex: 0,
				}}
			/>

			<motion.div
				initial={{ opacity: 0, y: 30 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.2 }}
				className="relative z-10 w-full max-w-lg rounded-lg bg-white/70 p-8 shadow-xl backdrop-blur-md"
			>
				<div className="overflow-hidden">
					<OnboardingStep
						key={currentStep}
						title={steps[currentStep].title}
						onNext={nextStep}
						onPrev={prevStep}
						isFirstStep={currentStep === 0}
						isLastStep={currentStep === steps.length - 1}
					>
						{steps[currentStep].content}
					</OnboardingStep>
				</div>
			</motion.div>
		</div>
	);
};

export default OnboardingPage;
