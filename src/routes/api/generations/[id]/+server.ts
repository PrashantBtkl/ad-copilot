import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { refreshGeneration } from '$lib/server/generations';

export const GET: RequestHandler = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) {
		return json({ ok: false, error: 'Invalid generation id' }, { status: 400 });
	}
	const generation = await refreshGeneration(id);
	if (!generation) {
		return json({ ok: false, error: 'Generation not found' }, { status: 404 });
	}
	return json({ ok: true, generation });
};
