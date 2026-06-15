import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db, schema } from '$lib/server/db';
import { eq, desc } from 'drizzle-orm';
import { normalizeAd, type AdView } from '$lib/ads';

export const load: PageServerLoad = async ({ params }) => {
	const folderId = Number(params.folderId);
	if (!Number.isFinite(folderId)) throw error(404, 'Folder not found');

	const [folder, rows] = await Promise.all([
		db.select().from(schema.folders).where(eq(schema.folders.id, folderId)).get(),
		db
			.select()
			.from(schema.savedAds)
			.where(eq(schema.savedAds.folderId, folderId))
			.orderBy(desc(schema.savedAds.savedAt))
	]);

	if (!folder) throw error(404, 'Folder not found');

	const ads: AdView[] = rows.map((row) =>
		normalizeAd({
			ad_archive_id: row.adArchiveId,
			page_name: row.pageName,
			body_text: row.bodyText,
			cta: row.cta,
			display_format: row.displayFormat,
			landing_page: row.landingPage,
			ad_started_on: row.adStartedOn,
			image_url: row.localImagePath,
			video_url: row.videoHdUrl,
			is_video: !!row.videoHdUrl
		})
	);

	return { folderId, folderName: folder.name, ads };
};
