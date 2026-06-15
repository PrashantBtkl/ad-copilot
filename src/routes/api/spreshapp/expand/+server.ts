import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { expandAdQuery, isSpreshAppConfigured } from '$lib/server/spreshapp-api';

export const POST: RequestHandler = async ({ request }) => {
	if (!isSpreshAppConfigured()) {
		return json({ error: 'SpreshApp not configured' }, { status: 503 });
	}
	const { query } = await request.json();
	try {
		const expansion = await expandAdQuery(query);
		return json(expansion);
	} catch (e) {
		return json({ error: e instanceof Error ? e.message : 'Expansion failed' }, { status: 500 });
	}
};
