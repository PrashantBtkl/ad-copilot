import { getSetting } from '$lib/server/settings';

export type McpServerName = 'spreshapp' | 'higgsfield';

export interface McpServerConfig {
	name: McpServerName;
	label: string;
	url: string;
	token?: string;
}

function build(
	name: McpServerName,
	label: string,
	url?: string,
	token?: string
): McpServerConfig | null {
	if (!url?.trim()) return null;
	return { name, label, url: url.trim(), token: token?.trim() || undefined };
}

/** Returns configured MCP servers. Reads fresh from DB/env on every call. */
export function configuredServers(): McpServerConfig[] {
	return [
		build('spreshapp', 'SpreshApp', getSetting('spreshapp_mcp_url'), getSetting('spreshapp_mcp_token')),
		build('higgsfield', 'Higgsfield', getSetting('higgsfield_mcp_url'), getSetting('higgsfield_mcp_token'))
	].filter((s): s is McpServerConfig => s !== null);
}

export function isConfigured(name: McpServerName): boolean {
	return configuredServers().some((s) => s.name === name);
}
