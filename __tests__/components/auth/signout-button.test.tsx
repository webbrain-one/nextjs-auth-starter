import { SignOut } from "@/components/auth/signout-button";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("SignOut Component", () => {
	it("renders correctly", () => {
		render(<SignOut />);
		const button = screen.getByRole("button");
		expect(button).toBeInTheDocument();
		expect(button).toHaveTextContent("Sign Out");
	});

	it("has a form with server action", () => {
		const { container } = render(<SignOut />);
		const form = container.querySelector("form");
		expect(form).toBeInTheDocument();
	});
});
