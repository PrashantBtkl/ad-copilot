import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { callTool, unwrapToolResult } from '$lib/server/mcp/clients';
import { isConfigured, type McpServerName } from '$lib/server/mcp/config';

const SERVERS: McpServerName[] = ['spreshapp', 'higgsfield'];

/** Direct MCP tool call for structured pages (no LLM involved). */
export const POST: RequestHandler = async ({ request }) => {
	let body: { server?: string; tool?: string; args?: Record<string, unknown> };
	try {
		body = await request.json();
	} catch {
		return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
	}

	const { server, tool, args } = body;
	if (!server || !SERVERS.includes(server as McpServerName)) {
		return json({ ok: false, error: 'Unknown MCP server' }, { status: 400 });
	}
	if (!tool) {
		return json({ ok: false, error: 'Missing tool name' }, { status: 400 });
	}
	if (!isConfigured(server as McpServerName)) {
		return json(
			{ ok: false, error: `The ${server} integration is not configured`, notConfigured: true },
			{ status: 503 }
		);
	}

	try {
		const result = await callTool(server as McpServerName, tool, args ?? {});
		const data = unwrapToolResult(result);
		if (result.isError) {
			return json({ ok: false, error: 'Tool returned an error', detail: data }, { status: 502 });
		}
		return json({ ok: true, data });
	} catch (err) {
		console.error(`[tool] ${server}.${tool} failed:`, err);
		return json({ ok: false, error: 'MCP tool call failed' }, { status: 502 });
	}
};
