import { json } from '@sveltejs/kit';
import { db, schema } from '$lib/server/db';
import { desc } from 'drizzle-orm';
import type { RequestHandler } from './$types';

const CORS_HEADERS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type'
};

export const OPTIONS: RequestHandler = async () => {
	return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const GET: RequestHandler = async () => {
	const folders = await db
		.select()
		.from(schema.folders)
		.orderBy(desc(schema.folders.createdAt));
	return json({ folders }, { headers: CORS_HEADERS });
};

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON' }, { status: 400, headers: CORS_HEADERS });
	}

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const name = String((body as any)?.name ?? '').trim();
	if (!name) {
		return json({ error: 'name is required' }, { status: 400, headers: CORS_HEADERS });
	}

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const description = String((body as any)?.description ?? '').trim() || null;

	const result = await db
		.insert(schema.folders)
		.values({ name, description, createdAt: Date.now() })
		.returning();

	return json(result[0], { status: 201, headers: CORS_HEADERS });
};
