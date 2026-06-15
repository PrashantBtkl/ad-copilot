/** Defensive view models for Meta Ads insight data. The official Meta Ads MCP's
 *  exact result shapes are not fixed, so every extractor tolerates a range of
 *  key names and nesting (bare array, { data }, { insights }, { results }). */

export interface CreativeRow {
	id: string;
	name?: string;
	thumbnailUrl?: string;
	spend?: number;
	impressions?: number;
	clicks?: number;
	ctr?: number;
	cpc?: number;
	cpm?: number;
	roas?: number;
	reach?: number;
}

export type RankMetric = 'spend' | 'roas' | 'ctr' | 'impressions' | 'clicks';

/* eslint-disable @typescript-eslint/no-explicit-any */
function num(v: any): number | undefined {
	if (typeof v === 'number' && Number.isFinite(v)) return v;
	if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
	return undefined;
}
function str(v: any): string | undefined {
	return typeof v === 'string' && v ? v : undefined;
}
function pick(obj: any, keys: string[]): any {
	for (const k of keys) {
		if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
	}
	return undefined;
}

/** Meta returns ROAS as an array like [{ action_type, value }]. */
function roasOf(raw: any): number | undefined {
	const direct = num(pick(raw, ['roas', 'website_purchase_roas']));
	if (direct !== undefined) return direct;
	const arr = pick(raw, ['purchase_roas']);
	if (Array.isArray(arr) && arr.length) return num(arr[0]?.value);
	return undefined;
}

/** Unwraps a Meta MCP tool result into a list of row objects. */
export function extractRows(result: any): any[] {
	let data = result;
	if (data && typeof data === 'object' && !Array.isArray(data)) {
		data = pick(data, ['data', 'insights', 'results', 'rows', 'ads', 'campaigns']) ?? data;
	}
	return Array.isArray(data) ? data : [];
}

export function normalizeCreative(raw: any): CreativeRow {
	return {
		id: String(pick(raw, ['ad_id', 'id', 'creative_id', 'adId']) ?? pick(raw, ['ad_name', 'name']) ?? ''),
		name: str(pick(raw, ['ad_name', 'name', 'creative_name', 'campaign_name'])),
		thumbnailUrl: str(pick(raw, ['thumbnail_url', 'image_url', 'creative_thumbnail', 'thumbnail'])),
		spend: num(pick(raw, ['spend', 'amount_spent', 'cost'])),
		impressions: num(pick(raw, ['impressions'])),
		clicks: num(pick(raw, ['clicks', 'inline_link_clicks'])),
		ctr: num(pick(raw, ['ctr', 'inline_link_click_ctr'])),
		cpc: num(pick(raw, ['cpc'])),
		cpm: num(pick(raw, ['cpm'])),
		roas: roasOf(raw),
		reach: num(pick(raw, ['reach']))
	};
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function extractCreatives(result: unknown): CreativeRow[] {
	return extractRows(result)
		.map(normalizeCreative)
		.filter((c) => c.id);
}

export function rankCreatives(rows: CreativeRow[], metric: RankMetric): CreativeRow[] {
	return [...rows].sort((a, b) => (b[metric] ?? -Infinity) - (a[metric] ?? -Infinity));
}

export function formatMetric(value: number | undefined, kind: 'currency' | 'number' | 'percent' | 'ratio'): string {
	if (value === undefined) return '—';
	switch (kind) {
		case 'currency':
			return '$' + value.toLocaleString(undefined, { maximumFractionDigits: 0 });
		case 'percent':
			return value.toFixed(2) + '%';
		case 'ratio':
			return value.toFixed(2) + 'x';
		default:
			return value.toLocaleString(undefined, { maximumFractionDigits: 0 });
	}
}
