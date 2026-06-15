import { sql } from 'drizzle-orm';
import { sqliteTable, text, integer, unique } from 'drizzle-orm/sqlite-core';

export const generations = sqliteTable('generations', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	type: text('type', { enum: ['image', 'video'] }).notNull(),
	prompt: text('prompt').notNull(),
	model: text('model'),
	mcpGenerationId: text('mcp_generation_id'),
	status: text('status', { enum: ['pending', 'processing', 'completed', 'failed'] })
		.notNull()
		.default('pending'),
	assetPath: text('asset_path'),
	thumbnailPath: text('thumbnail_path'),
	sourceUrl: text('source_url'),
	metadata: text('metadata', { mode: 'json' }),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
});

export const folders = sqliteTable('folders', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	description: text('description'),
	createdAt: integer('created_at').notNull().default(sql`(unixepoch() * 1000)`)
});

export const savedAds = sqliteTable(
	'saved_ads',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		adArchiveId: text('ad_archive_id').notNull(),
		carouselIndex: integer('carousel_index').notNull().default(0),
		pageId: text('page_id'),
		pageName: text('page_name'),
		bodyText: text('body_text'),
		cta: text('cta'),
		displayFormat: text('display_format'),
		landingPage: text('landing_page'),
		adStartedOn: integer('ad_started_on'),
		localImagePath: text('local_image_path'),
		localVideoPath: text('local_video_path'),
		originalImageUrl: text('original_image_url'),
		videoHdUrl: text('video_hd_url'),
		folderId: integer('folder_id').references(() => folders.id, { onDelete: 'set null' }),
		savedAt: integer('saved_at').notNull().default(sql`(unixepoch() * 1000)`)
	},
	(t) => [unique('saved_ads_archive_carousel').on(t.adArchiveId, t.carouselIndex)]
);

export const settings = sqliteTable('settings', {
	key: text('key').primaryKey(),
	value: text('value').notNull()
});

export type Generation = typeof generations.$inferSelect;
export type NewGeneration = typeof generations.$inferInsert;
export type Folder = typeof folders.$inferSelect;
export type NewFolder = typeof folders.$inferInsert;
export type SavedAd = typeof savedAds.$inferSelect;
export type NewSavedAd = typeof savedAds.$inferInsert;
export type Setting = typeof settings.$inferSelect;
