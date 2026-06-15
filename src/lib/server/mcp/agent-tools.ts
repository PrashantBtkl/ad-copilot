import { tool, jsonSchema, type ToolSet } from 'ai';
import { configuredServers } from './config';
import { callTool, listTools, unwrapToolResult } from './clients';
import { isMetaConfigured, runInsights, runListCampaigns, runListAds } from '$lib/server/meta-api';

/** Builds the merged AI SDK tool set from every configured MCP server plus
 *  static Meta Ads API tools when Meta is configured. */
export async function getAgentTools(): Promise<ToolSet> {
	const set: ToolSet = {};

	for (const server of configuredServers()) {
		let tools;
		try {
			tools = await listTools(server.name);
		} catch (err) {
			console.error(`[mcp] failed to list tools for ${server.name}:`, err);
			continue;
		}
		for (const t of tools) {
			set[t.name] = tool({
				description: `[${server.label}] ${t.description ?? t.name}`,
				inputSchema: jsonSchema((t.inputSchema as object) ?? { type: 'object', properties: {} }),
				execute: async (args) => {
					const result = await callTool(server.name, t.name, args as Record<string, unknown>);
					if (result.isError) {
						return { error: true, detail: unwrapToolResult(result) };
					}
					return unwrapToolResult(result);
				}
			});
		}
	}

	if (isMetaConfigured()) {
		set['meta_get_ad_insights'] = tool({
			description: '[Meta Ads] Get ad-level performance insights (spend, impressions, CTR, ROAS) for the configured ad account.',
			inputSchema: jsonSchema({
				type: 'object',
				properties: {
					date_preset: { type: 'string', description: 'e.g. last_30d, last_7d, this_month' },
					campaign_id: { type: 'string', description: 'Filter to a specific campaign ID' }
				}
			}),
			execute: async (args) => runInsights(args as Record<string, string | undefined>)
		});
		set['meta_list_campaigns'] = tool({
			description: '[Meta Ads] List all campaigns in the configured ad account.',
			inputSchema: jsonSchema({ type: 'object', properties: {} }),
			execute: async () => runListCampaigns()
		});
		set['meta_list_ads'] = tool({
			description: '[Meta Ads] List individual ads in the configured ad account.',
			inputSchema: jsonSchema({
				type: 'object',
				properties: {
					campaign_id: { type: 'string', description: 'Filter to a specific campaign ID' }
				}
			}),
			execute: async (args) => runListAds(args as Record<string, string | undefined>)
		});
	}

	return set;
}
