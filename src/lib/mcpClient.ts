/** Browser-side helper to call an MCP tool through the /api/tool endpoint. */

export class McpToolError extends Error {
	notConfigured: boolean;
	constructor(message: string, notConfigured = false) {
		super(message);
		this.name = 'McpToolError';
		this.notConfigured = notConfigured;
	}
}

export async function mcpTool<T = unknown>(
	server: 'spreshapp' | 'higgsfield',
	tool: string,
	args: Record<string, unknown> = {},
	fetchFn: typeof fetch = fetch
): Promise<T> {
	const res = await fetchFn('/api/tool', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ server, tool, args })
	});
	const body = await res.json().catch(() => ({}));
	if (!res.ok || !body.ok) {
		throw new McpToolError(body.error ?? `Request failed (${res.status})`, body.notConfigured === true);
	}
	return body.data as T;
}
