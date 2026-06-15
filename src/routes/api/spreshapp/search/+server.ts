import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { searchAds, isSpreshAppConfigured } from '$lib/server/spreshapp-api';

export const POST: RequestHandler = async ({ request }) => {
	if (!isSpreshAppConfigured()) {
		return json({ error: 'SpreshApp not configured' }, { status: 503 });
	}
	const body = await request.json();
	try {
		const result = await searchAds(body);
		return json(result);
	} catch (e) {
		return json({ error: e instanceof Error ? e.message : 'Search failed' }, { status: 500 });
	}
};
