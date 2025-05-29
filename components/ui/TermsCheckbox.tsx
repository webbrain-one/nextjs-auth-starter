import type { ChangeEvent } from "react";

interface TermsCheckboxProps {
	checked: boolean;
	onChange: (checked: boolean) => void;
}

export const TermsCheckbox = ({ checked, onChange }: TermsCheckboxProps) => {
	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		onChange(e.target.checked);
	};

	return (
		<div className="flex items-start space-x-3 select-none">
			<div className="flex-shrink-0 mt-0.5 relative">
				<input
					type="checkbox"
					id="terms-checkbox"
					checked={checked}
					onChange={handleChange}
					className="sr-only" // Visually hidden but still accessible
				/>
				<label
					htmlFor="terms-checkbox"
					className={`h-5 w-5 rounded border-2 cursor-pointer inline-flex items-center justify-center transition-all duration-200 ${checked ? "border-quantum-cyan bg-quantum-cyan/20" : "border-neutral-500 hover:border-quantum-cyan"}`}
				>
					{checked && (
						<svg
							xmlns="http://www.w3.org/2000/svg"
							className="h-3.5 w-3.5 text-quantum-cyan"
							viewBox="0 0 20 20"
							fill="currentColor"
							aria-hidden="true"
						>
							<title>Checkmark</title>
							<path
								fillRule="evenodd"
								d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
								clipRule="evenodd"
							/>
						</svg>
					)}
				</label>
			</div>
			<div>
				<label
					htmlFor="terms-checkbox"
					className="text-sm text-neutral-300 hover:text-neutral-100 cursor-pointer transition-colors duration-200"
				>
					I agree to the{" "}
					<a
						href="https://quasar.nexus/terms-of-service"
						target="_blank"
						rel="noopener noreferrer"
						className="underline text-quantum-cyan hover:text-quantum-cyan-400 transition-colors duration-200"
						onClick={(e) => e.stopPropagation()}
					>
						Terms of Service
					</a>{" "}
					and{" "}
					<a
						href="https://quasar.nexus/privacy-policy"
						target="_blank"
						rel="noopener noreferrer"
						className="underline text-quantum-cyan hover:text-quantum-cyan-400 transition-colors duration-200"
						onClick={(e) => e.stopPropagation()}
					>
						Privacy Policy
					</a>
				</label>
			</div>
		</div>
	);
};
