// Simple, extensible logger for auditing session key events
export function logEvent(event: string, details: Record<string, unknown>) {
	// In production, replace with a real logger (Winston, Datadog, etc.)
	console.log(`[${new Date().toISOString()}] ${event}:`, JSON.stringify(details));
}
