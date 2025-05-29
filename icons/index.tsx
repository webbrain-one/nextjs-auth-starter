"use client";

import { Check as CheckIcon, ChevronRight, Link as LinkIcon } from "lucide-react";
import type { LucideProps } from "lucide-react";
import * as React from "react";

// Re-export icons with consistent props interface
export const Check = (props: LucideProps): JSX.Element => {
	return <CheckIcon {...props} />;
};

export const Link = (props: LucideProps): JSX.Element => {
	return <LinkIcon {...props} />;
};

// Using ChevronRight instead of CaretRight as it's more commonly used
export const CaretRight = (props: LucideProps): JSX.Element => {
	return <ChevronRight {...props} />;
};

// Also export the underlying Lucide icons directly for additional flexibility
export { CheckIcon, LinkIcon, ChevronRight };
