/* eslint-disable @next/next/no-img-element */
"use client";

// AtlasOnboarding moved from _archive/onboarding/AtlasOnboarding.tsx
// Provides an interactive onboarding wizard that mimics Atlas assistant GUI.
// Minor adjustments: swapped any absolute asset paths that no longer exist, but otherwise logic unchanged.

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import React from "react";

// ---------- Types ----------
interface AssistanceItem {
	icon: string;
	text: string;
	desc: string;
}

// ---------- Animation variants ----------
const fadeInUp = {
	initial: { opacity: 0, y: 20 },
	animate: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
	},
	exit: {
		opacity: 0,
		y: -20,
		transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
	},
};

const thinkingDots = {
	initial: { opacity: 0 },
	animate: {
		opacity: 1,
		transition: {
			repeat: Number.POSITIVE_INFINITY,
			duration: 0.8,
			repeatType: "reverse" as const,
		},
	},
};

// ---------- Content data ----------
const assistanceItems: AssistanceItem[] = [
	{
		icon: "🔬",
		text: "Analyze clinical data",
		desc: "I can help interpret lab results, imaging findings, and more.",
	},
	{
		icon: "📚",
		text: "Research assistance",
		desc: "I'll help you find and analyze relevant medical literature.",
	},
	{
		icon: "📋",
		text: "Clinical guidelines",
		desc: "I can provide current best practices and treatment protocols.",
	},
	{
		icon: "📄",
		text: "Review documentation quality",
		desc: "I'll help ensure your documentation is thorough and compliant.",
	},
];

// ---------- Component ----------
export default function AtlasOnboarding({ onComplete }: { onComplete?: () => void }) {
	const [step, setStep] = useState<"greeting" | "intro" | "askName" | "purpose" | "actions">(
		"greeting"
	);
	const [name, setName] = useState("");
	const [input, setInput] = useState("");
	const [isTyping, setIsTyping] = useState(true);
	const [displayText, setDisplayText] = useState("");
	const [showThinking, setShowThinking] = useState(false);

	// Typing animation effect
	useEffect(() => {
		const getStepText = () => {
			switch (step) {
				case "greeting":
					return "Hi there. I'm an AI assistant, but you can call me Atlas.";
				case "intro":
					return "I was developed by QUASAR Nexus to support clinicians, patients, and healthcare systems with intelligent, real-time medical assistance. I'm here to help you navigate the complex world of medicine—with clarity, compassion, and precision.";
				case "askName":
					return "Before we begin, may I ask your name? It helps me personalize our interaction, but it's completely optional.";
				case "purpose":
					return `It's wonderful to meet you${name ? `, ${name}` : ""}. I'm here to assist you in any way I can—whether that's with clinical work, research, or patient care. What brings you here today?`;
				case "actions":
					return "Let me show you just a few examples of how I can help. But remember, these are just starting points—your imagination is the limit of what we can explore together:";
				default:
					return "";
			}
		};

		const text = getStepText();
		let index = 0;
		setIsTyping(true);
		setDisplayText("");
		setShowThinking(true);

		// Add initial thinking delay
		const thinkingDelay = setTimeout(() => {
			setShowThinking(false);

			const interval = setInterval(() => {
				if (index < text.length) {
					setDisplayText((prev) => prev + text.charAt(index));
					index++;
				} else {
					setIsTyping(false);
					clearInterval(interval);
				}
			}, 30);
		}, 800);

		return () => clearTimeout(thinkingDelay);
	}, [step, name]);

	const handleNext = () => {
		switch (step) {
			case "greeting":
				setStep("intro");
				break;
			case "intro":
				setStep("askName");
				break;
			case "askName":
				setName(input.trim());
				setStep("purpose");
				break;
			case "purpose":
				setStep("actions");
				break;
			case "actions":
				if (onComplete) onComplete();
				break;
		}
		setInput("");
	};

	const handleSkip = () => {
		if (step === "askName") {
			setStep("purpose");
			setInput("");
		}
	};

	// Base styles for the main container
	const containerBaseClassName =
		"relative bg-gradient-to-br from-slate-900/95 to-slate-800/95 text-white rounded-2xl shadow-premium backdrop-blur-xl border border-white/10 p-8 space-y-6 overflow-hidden";

	return (
		<div className="max-w-xl mx-auto">
			<motion.div
				className={containerBaseClassName}
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.6 }}
			>
				{/* Ambient background effects - These are standard divs, no motion needed */}
				<div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-blue-500/10 rounded-2xl pointer-events-none" />
				<div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.02] mix-blend-overlay pointer-events-none" />

				<AnimatePresence mode="wait">
					<motion.div
						key={step}
						variants={fadeInUp}
						initial="initial"
						animate="animate"
						exit="exit"
						className="relative space-y-6"
					>
						<div className="flex items-start space-x-4">
							<div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
								<span className="text-blue-400 font-semibold">A</span>
							</div>
							<div className="flex-1 space-y-4">
								{showThinking ? (
									<motion.div
										variants={thinkingDots}
										initial="initial"
										animate="animate"
										className="flex space-x-1"
									>
										<span className="w-2 h-2 bg-blue-400/50 rounded-full" />
										<span className="w-2 h-2 bg-blue-400/50 rounded-full" />
										<span className="w-2 h-2 bg-blue-400/50 rounded-full" />
									</motion.div>
								) : (
									<>
										<p className="text-lg leading-relaxed">
											{displayText}
											{isTyping && <span className="animate-pulse">|</span>}
										</p>
										{!isTyping && (
											<motion.div variants={fadeInUp} className="space-y-4">
												{step === "askName" && (
													<div className="space-y-4">
														<div className="relative group">
															<input
																type="text"
																className="w-full px-6 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-blue-500/50 transition-colors duration-300"
																placeholder="Enter your name (optional)"
																value={input}
																onChange={(e) => setInput(e.target.value)}
																onKeyDown={(e) => e.key === "Enter" && handleNext()}
															/>
														</div>
														<div className="flex items-center space-x-4">
															<button
																type="button"
																onClick={handleNext}
																className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors duration-300"
															>
																Submit
															</button>
															<button
																type="button"
																onClick={handleSkip}
																className="text-gray-400 hover:text-gray-200 text-sm"
															>
																Skip
															</button>
														</div>
													</div>
												)}

												{step === "purpose" && (
													<div className="space-y-4">
														<textarea
															className="w-full min-h-[120px] px-6 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-blue-500/50 transition-colors duration-300"
															placeholder="Describe what you hope to achieve..."
															value={input}
															onChange={(e) => setInput(e.target.value)}
														/>
														<button
															type="button"
															onClick={handleNext}
															className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors duration-300"
														>
															Continue
														</button>
													</div>
												)}

												{step === "actions" && (
													<div className="space-y-6">
														<ul className="space-y-4">
															{assistanceItems.map((item) => (
																<li key={item.text} className="flex items-start space-x-4">
																	<span className="text-2xl" role="img" aria-label={item.text}>
																		{item.icon}
																	</span>
																	<div>
																		<h4 className="font-semibold text-white mb-1">{item.text}</h4>
																		<p className="text-gray-400 text-sm">{item.desc}</p>
																	</div>
																</li>
															))}
														</ul>
														<button
															type="button"
															onClick={handleNext}
															className="px-6 py-2 bg-gradient-to-r from-quantum-cyan-500 to-neural-indigo-500 hover:from-quantum-cyan-400 hover:to-neural-indigo-400 rounded-lg transition-colors duration-300"
														>
															Finish Onboarding
														</button>
													</div>
												)}
											</motion.div>
										)}
									</>
								)}
							</div>
						</div>
					</motion.div>
				</AnimatePresence>
			</motion.div>
		</div>
	);
}
