"use server";

import { NextResponse } from "next/server";

export async function POST(request: Request) {
	try {
		const { email, password } = await request.json();
		if (!email || !password) {
			return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
		}
		// Dynamically import authenticateUser only on the server
		const { authenticateUser } = await import("@/lib/user-service");
		const user = await authenticateUser(email, password);
		if (!user) {
			return NextResponse.json({ user: null }, { status: 401 });
		}
		// Return user data (without password)
		return NextResponse.json({ user });
	} catch (error) {
		console.error("Credentials auth error:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}
