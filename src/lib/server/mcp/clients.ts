import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { configuredServers, type McpServerName, type McpServerConfig } from './config';

export interface McpToolInfo {
	name: string;
	description?: string;
	inputSchema: unknown;
}

export interface McpToolResult {
	content: Array<{ type: string; text?: string; [k: string]: unknown }>;
	structuredContent?: unknown;
	isError?: boolean;
}

interface CachedClient {
	url: string;
	token: string | undefined;
	promise: Promise<Client>;
}

const clients = new Map<McpServerName, CachedClient>();

async function connect(config: McpServerConfig): Promise<Client> {
	const transport = new StreamableHTTPClientTransport(new URL(config.url), {
		requestInit: config.token
			? { headers: { Authorization: `Bearer ${config.token}` } }
			: undefined
	});
	const client = new Client(
		{ name: 'ad-copilot', version: '0.1.0' },
		{ capabilities: {} }
	);
	await client.connect(transport);
	return client;
}

export async function getClient(name: McpServerName): Promise<Client> {
	const config = configuredServers().find((s) => s.name === name);
	if (!config) throw new Error(`MCP server "${name}" is not configured`);

	const cached = clients.get(name);
	// Reuse only if URL and token match the current settings
	if (cached && cached.url === config.url && cached.token === config.token) {
		return cached.promise;
	}

	const promise = connect(config).catch((err) => {
		clients.delete(name);
		throw err;
	});
	clients.set(name, { url: config.url, token: config.token, promise });
	return promise;
}

export async function listTools(name: McpServerName): Promise<McpToolInfo[]> {
	const client = await getClient(name);
	const res = await client.listTools();
	return res.tools.map((t) => ({
		name: t.name,
		description: t.description,
		inputSchema: t.inputSchema
	}));
}

export async function callTool(
	name: McpServerName,
	toolName: string,
	args: Record<string, unknown>
): Promise<McpToolResult> {
	const client = await getClient(name);
	const res = await client.callTool({ name: toolName, arguments: args });
	return res as McpToolResult;
}

/** Extracts a usable value from an MCP tool result: structured content if present,
 *  otherwise parsed JSON text, otherwise raw concatenated text. */
export function unwrapToolResult(result: McpToolResult): unknown {
	if (result.structuredContent !== undefined) return result.structuredContent;
	const text = (result.content ?? [])
		.filter((c) => c.type === 'text' && typeof c.text === 'string')
		.map((c) => c.text as string)
		.join('\n');
	if (!text) return result.content ?? null;
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}
