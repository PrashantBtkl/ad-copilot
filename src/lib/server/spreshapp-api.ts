import { getSetting } from './settings';

function baseUrl(): string | null {
	const url = getSetting('spreshapp_mcp_url');
	if (!url) return null;
	return url.replace(/\/mcp\/?$/, '');
}

function apiToken(): string | null {
	return getSetting('spreshapp_mcp_token') ?? null;
}

export function isSpreshAppConfigured(): boolean {
	return !!(baseUrl() && apiToken());
}

async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
	const base = baseUrl();
	const token = apiToken();
	if (!base || !token) throw new Error('SpreshApp not configured');
	return fetch(`${base}${path}`, {
		...options,
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
			...((options.headers as Record<string, string>) ?? {})
		}
	});
}

export interface PageResult {
	page_id: string;
	name: string;
	category: string;
	image_uri: string;
	likes: number;
	verification: string;
}

export interface FollowedBrand {
	page_id: string;
	page_name: string | null;
	page_image_url: string | null;
	total_active_ads: number | null;
	total_video_ads: number | null;
	total_image_ads: number | null;
	last_ads_fetched_at: string | null;
}

export async function searchBrands(q: string): Promise<PageResult[]> {
	const res = await apiFetch(`/brand/page-search?q=${encodeURIComponent(q)}`);
	if (!res.ok) throw new Error(`Brand search failed: ${res.status}`);
	const data = await res.json();
	return data.pages ?? [];
}

export async function getFollowedBrands(): Promise<FollowedBrand[]> {
	const res = await apiFetch('/brand/follow');
	if (!res.ok) return [];
	return res.json();
}

export async function followBrand(pageId: string): Promise<void> {
	const res = await apiFetch('/brand/follow', {
		method: 'POST',
		body: JSON.stringify({ page_id: pageId })
	});
	if (!res.ok) {
		const data = await res.json().catch(() => ({}));
		throw new Error((data as { message?: string; error?: string }).message ?? (data as { error?: string }).error ?? `Follow failed: ${res.status}`);
	}
}

export async function getBrandAds(pageId: string): Promise<unknown> {
	const res = await apiFetch(`/brand/active-ads/${pageId}`);
	if (!res.ok) throw new Error(`Failed to load ads: ${res.status}`);
	return res.json();
}

export async function getBrandOverview(pageId: string): Promise<unknown> {
	const res = await apiFetch(`/brand/overview/${pageId}`);
	if (!res.ok) throw new Error(`Failed to load overview: ${res.status}`);
	return res.json();
}

export interface RawAd {
	ad_archive_id: string;
	page_name: string;
	page_id: string;
	page_profile_image: string;
	body_text: string;
	title: string;
	start_date: number;
	end_date: number;
	original_image_url: string;
	video_hd_url: string;
	video_preview_image_url: string;
	display_format: string;
	cta: string;
	landing_page: string;
	carousel_index: number;
	is_active: boolean;
	publisher_platforms: string[];
	page_like_count: number;
}

export interface AdSearchResult {
	ads: RawAd[];
	next_cursor: string | null;
}

export interface AdQueryExpansion {
	entity_type: string;
	core_entity: string;
	audience: string | null;
	country_code: string | null;
	media_type: string;
	fanout_queries: string[];
}

export async function expandAdQuery(query: string): Promise<AdQueryExpansion> {
	const res = await apiFetch('/ad-search/expand', {
		method: 'POST',
		body: JSON.stringify({ query })
	});
	if (!res.ok) throw new Error(`Query expansion failed: ${res.status}`);
	return res.json();
}

export async function searchAds(params: {
	query: string;
	active_status?: string;
	media_type?: string;
	countries?: string[];
	cursor?: string;
}): Promise<AdSearchResult> {
	const res = await apiFetch('/ad-search', {
		method: 'POST',
		body: JSON.stringify(params)
	});
	if (!res.ok) throw new Error(`Ad search failed: ${res.status}`);
	return res.json();
}
