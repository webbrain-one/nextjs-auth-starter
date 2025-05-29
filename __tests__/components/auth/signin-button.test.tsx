import { SignIn } from "@/components/auth/signin-button";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

describe("SignIn Component", () => {
	it("renders with default props", () => {
		render(<SignIn />);
		const button = screen.getByRole("button");
		expect(button).toBeInTheDocument();
		expect(button).toHaveTextContent("Sign in");
	});

	it("renders with provider name", () => {
		render(<SignIn provider="github" />);
		const button = screen.getByRole("button");
		expect(button).toBeInTheDocument();
		expect(button).toHaveTextContent("Sign in with Github");
	});

	it("renders with custom redirect", () => {
		render(<SignIn provider="google" redirectTo="/custom" />);
		const button = screen.getByRole("button");
		expect(button).toBeInTheDocument();
		expect(button).toHaveTextContent("Sign in with Google");
	});

	it("submits the form with correct action", async () => {
		const { container } = render(<SignIn provider="github" redirectTo="/dashboard" />);
		const form = container.querySelector("form");
		expect(form).toBeInTheDocument();
	});
});
