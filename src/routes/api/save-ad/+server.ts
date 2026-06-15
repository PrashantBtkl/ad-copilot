import { json } from '@sveltejs/kit';
import { existsSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { env } from '$env/dynamic/private';
import { db, schema } from '$lib/server/db';
import { eq, and } from 'drizzle-orm';
import type { RequestHandler } from './$types';

const CORS_HEADERS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type'
};

export const OPTIONS: RequestHandler = async () => {
	return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON' }, { status: 400, headers: CORS_HEADERS });
	}

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const adResult = (body as any)?.ad_result ?? {};
	const adArchiveId = String(adResult.ad_archive_id ?? '').trim();
	if (!adArchiveId) {
		return json({ error: 'ad_archive_id is required' }, { status: 400, headers: CORS_HEADERS });
	}

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const folderId = (body as any)?.folder_id ? Number((body as any).folder_id) : null;
	const carouselIndex = Number(adResult.carousel_index ?? 0);

	const dataDir = env.DATA_DIR ?? './data';
	const savedAdsDir = join(dataDir, 'saved-ads');
	if (!existsSync(savedAdsDir)) mkdirSync(savedAdsDir, { recursive: true });

	let localImagePath: string | null = null;
	const imageUrl = String(adResult.original_image_url ?? '').trim();
	if (imageUrl) {
		try {
			const imgRes = await fetch(imageUrl, { signal: AbortSignal.timeout(15_000) });
			if (imgRes.ok) {
				const buf = Buffer.from(await imgRes.arrayBuffer());
				const filename = `${adArchiveId}-${carouselIndex}.jpg`;
				const fullPath = join(savedAdsDir, filename);
				await writeFile(fullPath, buf);
				localImagePath = join('saved-ads', filename);
			}
		} catch (err) {
			console.warn('[save-ad] image download failed:', err);
		}
	}

	const values = {
		adArchiveId,
		carouselIndex,
		pageId: String(adResult.page_id ?? '').trim() || null,
		pageName: String(adResult.page_name ?? '').trim() || null,
		bodyText: String(adResult.body_text ?? '').trim() || null,
		cta: String(adResult.cta ?? '').trim() || null,
		displayFormat: String(adResult.display_format ?? '').trim() || null,
		landingPage: String(adResult.landing_page ?? '').trim() || null,
		adStartedOn: adResult.start_date ? Number(adResult.start_date) : null,
		localImagePath,
		originalImageUrl: imageUrl || null,
		videoHdUrl: String(adResult.video_hd_url ?? '').trim() || null,
		folderId: folderId && Number.isFinite(folderId) ? folderId : null,
		savedAt: Date.now()
	};

	const existing = await db
		.select({ id: schema.savedAds.id })
		.from(schema.savedAds)
		.where(
			and(
				eq(schema.savedAds.adArchiveId, adArchiveId),
				eq(schema.savedAds.carouselIndex, carouselIndex)
			)
		)
		.get();

	let id: number;
	if (existing) {
		await db
			.update(schema.savedAds)
			.set(values)
			.where(eq(schema.savedAds.id, existing.id));
		id = existing.id;
	} else {
		const result = await db.insert(schema.savedAds).values(values).returning({ id: schema.savedAds.id });
		id = result[0].id;
	}

	return json({ ok: true, id }, { headers: CORS_HEADERS });
};
