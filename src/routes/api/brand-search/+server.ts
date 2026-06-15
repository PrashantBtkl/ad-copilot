import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { searchBrands, isSpreshAppConfigured } from '$lib/server/spreshapp-api';

export const GET: RequestHandler = async ({ url }) => {
	const q = url.searchParams.get('q') ?? '';
	if (q.length < 2) return json({ pages: [] });
	if (!isSpreshAppConfigured()) {
		return json({ pages: [], error: 'SpreshApp not configured' }, { status: 503 });
	}
	try {
		const pages = await searchBrands(q);
		return json({ pages });
	} catch (e) {
		return json(
			{ pages: [], error: e instanceof Error ? e.message : 'Search failed' },
			{ status: 500 }
		);
	}
};
