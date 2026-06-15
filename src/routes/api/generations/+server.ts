import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isConfigured } from '$lib/server/mcp/config';
import { createGeneration, listGenerations } from '$lib/server/generations';

export const GET: RequestHandler = async () => {
	return json({ ok: true, generations: await listGenerations() });
};

export const POST: RequestHandler = async ({ request }) => {
	let body: { type?: string; prompt?: string; model?: string };
	try {
		body = await request.json();
	} catch {
		return json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
	}

	const type = body.type === 'video' ? 'video' : 'image';
	const prompt = (body.prompt ?? '').trim();
	if (!prompt) {
		return json({ ok: false, error: 'A prompt is required' }, { status: 400 });
	}
	if (!isConfigured('higgsfield')) {
		return json(
			{ ok: false, error: 'Higgsfield is not configured', notConfigured: true },
			{ status: 503 }
		);
	}

	try {
		const generation = await createGeneration(type, prompt, body.model?.trim() || undefined);
		return json({ ok: true, generation });
	} catch (err) {
		console.error('[generations] create failed:', err);
		return json({ ok: false, error: 'Failed to start generation' }, { status: 502 });
	}
};
