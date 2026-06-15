import type { PageServerLoad } from './$types';
import {
	isSpreshAppConfigured,
	followBrand,
	getBrandAds,
	getBrandOverview
} from '$lib/server/spreshapp-api';
import { extractAds } from '$lib/ads';

export interface BrandOverview {
	top_personas?: Array<{ psychographics?: string; ad_archive_id?: string }>;
	problem_solution?: Array<{ problem_statement?: string; solution_presentation?: string }>;
	emotional_triggers?: Record<string, number>;
	audience_pain_points?: Record<string, number>;
}

export const load: PageServerLoad = async ({ params }) => {
	const pageId = params.brandId;

	if (!isSpreshAppConfigured()) {
		return { configured: false, pageId, brandName: pageId, ads: [], overview: null };
	}

	// Silently follow so the backend indexes this brand if it hasn't already.
	await followBrand(pageId).catch(() => {});

	let ads: ReturnType<typeof extractAds> = [];
	let overview: BrandOverview | null = null;
	let adsError: string | undefined;

	try {
		const res = await getBrandAds(pageId);
		ads = extractAds(res);
	} catch (err) {
		console.error('[competitors] getBrandAds failed:', err);
		adsError = err instanceof Error ? err.message : 'Failed to load active ads';
	}

	try {
		const res = await getBrandOverview(pageId);
		if (res && typeof res === 'object') overview = res as BrandOverview;
	} catch {
		// Overview needs time to build after first follow; treat as optional.
	}

	const brandName = ads.find((a) => a.pageName)?.pageName ?? pageId;
	return { configured: true, pageId, brandName, ads, overview, adsError };
};
