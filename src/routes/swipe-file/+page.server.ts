import type { PageServerLoad } from './$types';
import { db, schema } from '$lib/server/db';
import { desc } from 'drizzle-orm';
import type { Folder } from '$lib/server/db/schema';

export type { Folder as FolderRow };

export const load: PageServerLoad = async () => {
	const folders = await db
		.select()
		.from(schema.folders)
		.orderBy(desc(schema.folders.createdAt));
	return { folders };
};
