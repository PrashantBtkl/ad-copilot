import { getSetting } from '$lib/server/settings';
import { extractCreatives, type CreativeRow } from '$lib/analytics';

const BASE = 'https://graph.facebook.com/v25.0';

const INSIGHT_FIELDS =
	'reach,clicks,cpc,cpm,ctr,date_start,date_stop,frequency,impressions,spend,' +
	'video_p25_watched_actions,video_p50_watched_actions,video_p95_watched_actions,' +
	'actions,purchase_roas';

export interface MetaAccount {
	id: string;
	name?: string;
}

export function isMetaConfigured(): boolean {
	return !!(getSetting('meta_access_token')?.trim());
}

export async function fetchMetaAccounts(): Promise<MetaAccount[]> {
	const id = getSetting('meta_ad_account_id')?.trim();
	if (!id) return [];
	return [{ id }];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function paginate(path: string, params: Record<string, string>): Promise<any[]> {
	const token = getSetting('meta_access_token')?.trim() ?? '';
	let url: string | null =
		`${BASE}${path}?` + new URLSearchParams({ ...params, access_token: token }).toString();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const all: any[] = [];
	while (url) {
		const res = await fetch(url);
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const body = (await res.json()) as any;
		if (body?.error?.message) throw new Error(`Meta API: ${body.error.message}`);
		if (Array.isArray(body?.data)) all.push(...body.data);
		url = body?.paging?.next ?? null;
	}
	return all;
}

export async function fetchTopCreatives(): Promise<CreativeRow[] | null> {
	const accountId = getSetting('meta_ad_account_id')?.trim();
	if (!accountId) return null;
	try {
		const rows = await paginate(`/${accountId}/insights`, {
			level: 'ad',
			date_preset: 'last_30d',
			fields: INSIGHT_FIELDS,
			limit: '100'
		});
		const creatives = extractCreatives({ data: rows });
		return creatives.length ? creatives : null;
	} catch (err) {
		console.error('[meta-api] fetchTopCreatives failed:', err);
		return null;
	}
}

export async function runInsights(
	extraArgs: Record<string, string | undefined> = {}
): Promise<unknown> {
	const accountId = extraArgs.account_id ?? getSetting('meta_ad_account_id')?.trim() ?? '';
	const params: Record<string, string> = {
		level: extraArgs.level ?? 'ad',
		fields: INSIGHT_FIELDS,
		limit: '100'
	};
	if (extraArgs.date_preset) params.date_preset = extraArgs.date_preset;
	if (extraArgs.campaign_id) params.campaign_id = extraArgs.campaign_id;
	return paginate(`/${accountId}/insights`, params);
}

export async function runListCampaigns(): Promise<unknown> {
	const accountId = getSetting('meta_ad_account_id')?.trim() ?? '';
	return paginate(`/${accountId}/campaigns`, {
		fields: 'id,name,status,objective,daily_budget,lifetime_budget',
		limit: '100'
	});
}

export async function runListAds(
	extraArgs: Record<string, string | undefined> = {}
): Promise<unknown> {
	const accountId = getSetting('meta_ad_account_id')?.trim() ?? '';
	const params: Record<string, string> = {
		fields: 'id,name,status,campaign_id,adset_id,creative{id,thumbnail_url,body}',
		limit: '100'
	};
	if (extraArgs.campaign_id) {
		params.filtering = JSON.stringify([
			{ field: 'campaign.id', operator: 'EQUAL', value: extraArgs.campaign_id }
		]);
	}
	return paginate(`/${accountId}/ads`, params);
}
