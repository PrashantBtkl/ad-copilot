/** Shared, defensively-typed view models for ad and brand data coming from
 *  the SpreshApp MCP. The MCP wraps every result in an envelope:
 *  { data, citations?, next_cursor?, warnings? }. */

export interface AdView {
	id: string;
	platform?: string;
	pageName?: string;
	bodyText?: string;
	cta?: string;
	format?: string;
	imageUrl?: string;
	videoUrl?: string;
	isVideo?: boolean;
	publicUrl?: string;
	startedOn?: number;
	landingPage?: string;
}

export interface BrandView {
	pageId: string;
	name: string;
	category?: string;
	imageUrl?: string;
	likes?: number;
	verification?: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function str(v: any): string | undefined {
	return typeof v === 'string' && v ? v : undefined;
}
function num(v: any): number | undefined {
	return typeof v === 'number' ? v : undefined;
}

/** Pulls the `data` field out of an MCP envelope, tolerating raw values. */
export function envelopeData(result: any): any {
	if (result && typeof result === 'object' && 'data' in result) return result.data;
	return result;
}

export function normalizeAd(raw: any): AdView {
	const videoUrl = str(raw?.video_url);
	return {
		id: String(raw?.ad_archive_id ?? raw?.id ?? ''),
		platform: str(raw?.platform),
		pageName: str(raw?.page_name),
		bodyText: str(raw?.body_text),
		cta: str(raw?.cta),
		format: str(raw?.display_format),
		imageUrl: str(raw?.image_url),
		videoUrl,
		isVideo: raw?.is_video === true || !!videoUrl,
		publicUrl:
			str(raw?.public_url) ??
			(raw?.ad_archive_id
				? `https://www.facebook.com/ads/library/?id=${raw.ad_archive_id}`
				: undefined),
		startedOn: num(raw?.ad_started_on) ?? num(raw?.saved_at),
		landingPage: str(raw?.landing_page)
	};
}

/** Extracts an ad array from a tool result, handling both a bare array and
 *  the brand_list_active_ads shape ({ ads: [...] }). */
export function extractAds(result: any): AdView[] {
	const data = envelopeData(result);
	const list = Array.isArray(data) ? data : Array.isArray(data?.ads) ? data.ads : [];
	const seen = new Set<string>();
	return list.map(normalizeAd).filter((a: AdView) => {
		if (!a.id || seen.has(a.id)) return false;
		seen.add(a.id);
		return true;
	});
}

export function normalizeBrand(raw: any): BrandView {
	return {
		pageId: String(raw?.page_id ?? ''),
		name: str(raw?.name) ?? 'Unknown brand',
		category: str(raw?.category),
		imageUrl: str(raw?.image_url),
		likes: num(raw?.likes),
		verification: str(raw?.verification)
	};
}

export function extractBrands(result: any): BrandView[] {
	const data = envelopeData(result);
	const list = Array.isArray(data) ? data : [];
	return list.map(normalizeBrand).filter((b: BrandView) => b.pageId);
}
/* eslint-enable @typescript-eslint/no-explicit-any */
