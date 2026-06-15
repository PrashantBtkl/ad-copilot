import { env } from '$env/dynamic/private';
import { db, schema } from './db';
import { eq } from 'drizzle-orm';

export type SettingKey =
	| 'ai_provider'
	| 'ai_model'
	| 'anthropic_api_key'
	| 'openai_api_key'
	| 'openrouter_api_key'
	| 'gemini_api_key'
	| 'spreshapp_mcp_url'
	| 'spreshapp_mcp_token'
	| 'meta_access_token'
	| 'meta_ad_account_id'
	| 'higgsfield_mcp_url'
	| 'higgsfield_mcp_token';

export const ALL_KEYS: SettingKey[] = [
	'ai_provider',
	'ai_model',
	'anthropic_api_key',
	'openai_api_key',
	'openrouter_api_key',
	'gemini_api_key',
	'spreshapp_mcp_url',
	'spreshapp_mcp_token',
	'meta_access_token',
	'meta_ad_account_id',
	'higgsfield_mcp_url',
	'higgsfield_mcp_token'
];

function envFor(key: SettingKey): string | undefined {
	switch (key) {
		case 'ai_provider': return env.AI_PROVIDER;
		case 'ai_model': return env.AI_MODEL;
		case 'anthropic_api_key': return env.ANTHROPIC_API_KEY;
		case 'openai_api_key': return env.OPENAI_API_KEY;
		case 'openrouter_api_key': return env.OPENROUTER_API_KEY;
		case 'gemini_api_key': return env.GEMINI_API_KEY;
		case 'spreshapp_mcp_url': return env.SPRESHAPP_MCP_URL;
		case 'spreshapp_mcp_token': return env.SPRESHAPP_MCP_TOKEN;
		case 'meta_access_token': return env.META_ACCESS_TOKEN;
		case 'meta_ad_account_id': return env.META_AD_ACCOUNT_ID;
		case 'higgsfield_mcp_url': return env.HIGGSFIELD_MCP_URL;
		case 'higgsfield_mcp_token': return env.HIGGSFIELD_MCP_TOKEN;
	}
}

/** Read a setting: DB takes priority over environment variable. Synchronous (better-sqlite3). */
export function getSetting(key: SettingKey): string | undefined {
	const row = db
		.select({ value: schema.settings.value })
		.from(schema.settings)
		.where(eq(schema.settings.key, key))
		.get();
	if (row?.value?.trim()) return row.value.trim();
	return envFor(key)?.trim() || undefined;
}

/** Persist a setting to DB. Empty string removes the DB entry (env fallback takes over). */
export function setSetting(key: SettingKey, value: string): void {
	const trimmed = value.trim();
	if (!trimmed) {
		db.delete(schema.settings).where(eq(schema.settings.key, key)).run();
		return;
	}
	db.insert(schema.settings)
		.values({ key, value: trimmed })
		.onConflictDoUpdate({ target: schema.settings.key, set: { value: trimmed } })
		.run();
}

/** Returns all settings merged from DB and env. DB wins per key. */
export function getAllSettings(): Record<SettingKey, string | undefined> {
	return Object.fromEntries(ALL_KEYS.map((k) => [k, getSetting(k)])) as Record<
		SettingKey,
		string | undefined
	>;
}

/** True when an AI API key is available for the configured provider. */
export function isAiConfigured(): boolean {
	const provider = (getSetting('ai_provider') ?? 'anthropic').toLowerCase();
	switch (provider) {
		case 'openai': return !!(getSetting('openai_api_key'));
		case 'openrouter': return !!(getSetting('openrouter_api_key'));
		case 'gemini': return !!(getSetting('gemini_api_key'));
		default: return !!(getSetting('anthropic_api_key'));
	}
}
