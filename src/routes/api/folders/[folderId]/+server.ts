import { json, error } from '@sveltejs/kit';
import { db, schema } from '$lib/server/db';
import { eq, desc } from 'drizzle-orm';
import type { RequestHandler } from './$types';

const CORS_HEADERS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type'
};

export const OPTIONS: RequestHandler = async () => {
	return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const GET: RequestHandler = async ({ params }) => {
	const folderId = Number(params.folderId);
	if (!Number.isFinite(folderId)) throw error(400, 'Invalid folder ID');

	const ads = await db
		.select()
		.from(schema.savedAds)
		.where(eq(schema.savedAds.folderId, folderId))
		.orderBy(desc(schema.savedAds.savedAt));

	return json({ ads }, { headers: CORS_HEADERS });
};
