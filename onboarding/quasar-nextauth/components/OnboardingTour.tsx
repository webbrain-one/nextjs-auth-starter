/* eslint-disable @next/next/no-img-element */
"use client";

// OnboardingTour.tsx
// Hybrid onboarding slide tour component extracted from archived onboarding-modal.tsx
// Provides an overlay modal that walks new users through a multi‑step tour.
// Props:
//   isOpen     – controls visibility
//   onCloseAction    – fires if user clicks X icon
//   onCompleteAction – fires when user finishes final step OR chooses "Skip Tour".
//   userName   – optional user first name for personalised greeting.
//
// The parent page (e.g. /onboarding) is responsible for persisting
// completion state (e.g. localStorage) and deciding when to render this
// component.

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AnimatePresence, motion } from "framer-motion";
import {
	ArrowRight,
	Check,
	CircleUser,
	Database,
	FileText,
	LayoutDashboard,
	Sparkles,
	X,
} from "lucide-react";
import Image from "next/image";
import React, { useState, useEffect } from "react";

interface OnboardingTourProps {
	isOpen: boolean;
	onCloseAction: () => void;
	onCompleteAction: () => void;
	userName?: string;
}

// --------- Slide definitions ---------
const steps = [
	{
		title: "Welcome to QUASAR Nexus",
		description: "Your AI‑native healthcare assistant ecosystem",
		icon: <Sparkles className="h-6 w-6 text-primary" />,
		content: (userName?: string) => (
			<div className="text-center space-y-4">
				<div className="h-20 w-20 bg-primary/10 dark:bg-primary/20 rounded-full flex items-center justify-center mx-auto">
					<Sparkles className="h-10 w-10 text-primary" />
				</div>
				<h2 className="text-xl font-bold dark:text-white">Welcome, {userName || "there"}!</h2>
				<p className="text-muted-foreground dark:text-slate-300">
					We&apos;re excited to have you join QUASAR Nexus. Let&apos;s take a quick tour to get you
					familiar with the platform.
				</p>
			</div>
		),
	},
	{
		title: "Your Dashboard",
		description: "Central command center for all services",
		icon: <LayoutDashboard className="h-6 w-6 text-primary" />,
		content: () => (
			<div className="space-y-4">
				<div className="flex justify-center mb-8">
					<Image
						src="/circuit-pattern.svg" // placeholder illustration – replace once assets exist
						alt="Welcome to QUASAR Nexus"
						width={300}
						height={200}
						priority
						className="max-w-xs dark:invert-0"
					/>
				</div>
				<p className="dark:text-slate-300">
					The dashboard gives you an overview of your usage and quick access to all QUASAR services.
					You can:
				</p>
				<ul className="space-y-2">
					{[
						"Monitor your usage limits",
						"Launch services with one click",
						"See your recent activity",
					].map((item) => (
						<li key={item} className="flex items-start gap-2">
							<div className="h-5 w-5 rounded-full bg-primary/10 dark:bg-primary/20 flex-shrink-0 flex items-center justify-center mt-0.5">
								<Check className="h-3 w-3 text-primary" />
							</div>
							<span className="dark:text-slate-300">{item}</span>
						</li>
					))}
				</ul>
			</div>
		),
	},
	{
		title: "Atlas",
		description: "Your clinical knowledge assistant",
		icon: <Database className="h-6 w-6 text-primary" />,
		content: () => (
			<div className="space-y-4">
				<div className="flex justify-center mb-8">
					<Image
						src="/circuit-pattern.svg"
						alt="QUASAR Nexus Tools"
						width={300}
						height={200}
						priority
						className="max-w-xs dark:invert-0"
					/>
				</div>
				<p className="dark:text-slate-300">
					QUASAR Atlas provides evidence‑based answers to your clinical questions with:
				</p>
				<ul className="space-y-2">
					{[
						"Citations and references to medical literature",
						"Voice input capabilities",
						"Advanced search options for deeper research",
					].map((item) => (
						<li key={item} className="flex items-start gap-2">
							<div className="h-5 w-5 rounded-full bg-primary/10 dark:bg-primary/20 flex-shrink-0 flex items-center justify-center mt-0.5">
								<Check className="h-3 w-3 text-primary" />
							</div>
							<span className="dark:text-slate-300">{item}</span>
						</li>
					))}
				</ul>
			</div>
		),
	},
	{
		title: "Discharge+",
		description: "Generate comprehensive discharge instructions",
		icon: <FileText className="h-6 w-6 text-primary" />,
		content: () => (
			<div className="space-y-4">
				<div className="flex justify-center mb-8">
					<Image
						src="/circuit-pattern.svg"
						alt="QUASAR Nexus Chat"
						width={300}
						height={200}
						priority
						className="max-w-xs dark:invert-0"
					/>
				</div>
				<p className="dark:text-slate-300">
					QUASAR Discharge+ helps you create patient‑friendly discharge instructions in seconds:
				</p>
				<ul className="space-y-2">
					{[
						"Condition‑specific templates",
						"Medication instructions and warnings",
						"Follow‑up recommendation generator",
					].map((item) => (
						<li key={item} className="flex items-start gap-2">
							<div className="h-5 w-5 rounded-full bg-primary/10 dark:bg-primary/20 flex-shrink-0 flex items-center justify-center mt-0.5">
								<Check className="h-3 w-3 text-primary" />
							</div>
							<span className="dark:text-slate-300">{item}</span>
						</li>
					))}
				</ul>
			</div>
		),
	},
	{
		title: "Your Account",
		description: "Free tier benefits and features",
		icon: <CircleUser className="h-6 w-6 text-primary" />,
		content: () => (
			<div className="space-y-4">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div className="space-y-2 p-4 rounded-lg bg-primary/5 dark:bg-primary/10">
						<h3 className="font-medium dark:text-white">Free Tier Includes:</h3>
						<ul className="space-y-2">
							{[
								"50 Atlas conversations / month",
								"10 discharge instructions / month",
								"Dashboard access",
							].map((item) => (
								<li key={item} className="flex items-start gap-2">
									<div className="h-5 w-5 rounded-full bg-primary/10 dark:bg-primary/20 flex-shrink-0 flex items-center justify-center mt-0.5">
										<Check className="h-3 w-3 text-primary" />
									</div>
									<span className="dark:text-slate-300">{item}</span>
								</li>
							))}
						</ul>
					</div>
					<div className="space-y-2 p-4 rounded-lg bg-muted dark:bg-slate-800/40">
						<h3 className="font-medium dark:text-white">Premium Benefits:</h3>
						<ul className="space-y-2">
							{[
								"Unlimited conversations & instructions",
								"Provider Analytics access",
								"Priority access to new features",
							].map((item) => (
								<li key={item} className="flex items-start gap-2">
									<div className="h-5 w-5 rounded-full bg-primary/10 dark:bg-primary/20 flex-shrink-0 flex items-center justify-center mt-0.5">
										<Check className="h-3 w-3 text-primary" />
									</div>
									<span className="dark:text-slate-300">{item}</span>
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		),
	},
	{
		title: "Ready to Start?",
		description: "Begin using QUASAR Nexus now",
		icon: <ArrowRight className="h-6 w-6 text-primary" />,
		content: () => (
			<div className="text-center space-y-4">
				<div className="h-20 w-20 bg-green-100 dark:bg-green-800/20 rounded-full flex items-center justify-center mx-auto">
					<Check className="h-10 w-10 text-green-600 dark:text-green-400" />
				</div>
				<h2 className="text-xl font-bold dark:text-white">You&apos;re all set!</h2>
				<p className="text-muted-foreground dark:text-slate-300">
					You now have everything you need to get started with QUASAR Nexus. You can always access
					this guide from the help menu if you need a refresher.
				</p>
			</div>
		),
	},
];

// --------- Component ---------
export default function OnboardingTour({
	isOpen,
	onCloseAction,
	onCompleteAction,
	userName,
}: OnboardingTourProps) {
	const [currentStep, setCurrentStep] = useState(0);
	const [animationComplete, setAnimationComplete] = useState(false);
	const totalSteps = steps.length;

	// Disable body scroll while modal is open
	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "unset";
		}
		return () => {
			document.body.style.overflow = "unset";
		};
	}, [isOpen]);

	if (!isOpen) return null;

	const nextStep = () => {
		if (currentStep < totalSteps - 1) {
			setAnimationComplete(false);
			setCurrentStep((prev) => prev + 1);
		} else {
			// Finished tour
			onCompleteAction();
		}
	};

	const prevStep = () => {
		if (currentStep > 0) {
			setAnimationComplete(false);
			setCurrentStep((prev) => prev - 1);
		}
	};

	const skipTour = () => {
		onCompleteAction();
	};

	const currentStepData = steps[currentStep];
	const progress = ((currentStep + 1) / totalSteps) * 100;

	return (
		<div className="fixed inset-0 bg-black/50 dark:bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center overflow-y-auto p-4">
			<Card className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col bg-white dark:bg-slate-900">
				{/* Header */}
				<div className="flex justify-between items-center p-6 border-b dark:border-slate-700/60">
					<div className="flex items-center gap-4">
						<div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
							{currentStepData.icon}
						</div>
						<div>
							<h2 className="text-xl font-bold dark:text-white">{currentStepData.title}</h2>
							<p className="text-sm text-muted-foreground dark:text-slate-400">
								{currentStepData.description}
							</p>
						</div>
					</div>
					<button
						type="button"
						onClick={() => {
							onCloseAction();
							skipTour();
						}}
						className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
						aria-label="Close onboarding"
					>
						<X className="h-5 w-5" />
					</button>
				</div>

				{/* Progress Indicator */}
				<div className="px-6 py-2">
					<Progress value={progress} className="h-1.5" />
					<div className="flex justify-between mt-1 text-xs text-muted-foreground dark:text-slate-400">
						<span>
							Step {currentStep + 1} of {totalSteps}
						</span>
						<span>{Math.round(progress)}% Complete</span>
					</div>
				</div>

				{/* Content */}
				<div className="p-6 flex-1 overflow-y-auto">
					<AnimatePresence mode="wait">
						<motion.div
							key={currentStep}
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							exit={{ opacity: 0, x: -20 }}
							transition={{ duration: 0.3 }}
							onAnimationComplete={() => setAnimationComplete(true)}
						>
							{currentStepData.content(userName)}
						</motion.div>
					</AnimatePresence>
				</div>

				{/* Controls */}
				<div className="p-6 border-t dark:border-slate-700/60 flex justify-between">
					<div>
						{currentStep > 0 ? (
							<Button variant="outline" onClick={prevStep}>
								Back
							</Button>
						) : (
							<Button variant="outline" onClick={skipTour}>
								Skip Tour
							</Button>
						)}
					</div>
					<Button onClick={nextStep} className="gap-2" disabled={!animationComplete}>
						{currentStep < totalSteps - 1 ? (
							<>
								Next <ArrowRight className="h-4 w-4" />
							</>
						) : (
							"Get Started"
						)}
					</Button>
				</div>
			</Card>
		</div>
	);
}
