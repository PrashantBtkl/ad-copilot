import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { env } from '$env/dynamic/private';
import * as schema from './schema';

const dbPath = env.DATABASE_PATH ?? './data/ad-copilot.db';

const dir = dirname(dbPath);
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');

sqlite.exec(`
	CREATE TABLE IF NOT EXISTS generations (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		type TEXT NOT NULL,
		prompt TEXT NOT NULL,
		model TEXT,
		mcp_generation_id TEXT,
		status TEXT NOT NULL DEFAULT 'pending',
		asset_path TEXT,
		thumbnail_path TEXT,
		source_url TEXT,
		metadata TEXT,
		created_at INTEGER NOT NULL DEFAULT (unixepoch())
	);

	CREATE TABLE IF NOT EXISTS folders (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		description TEXT,
		created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
	);

	CREATE TABLE IF NOT EXISTS saved_ads (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		ad_archive_id TEXT NOT NULL,
		carousel_index INTEGER NOT NULL DEFAULT 0,
		page_id TEXT,
		page_name TEXT,
		body_text TEXT,
		cta TEXT,
		display_format TEXT,
		landing_page TEXT,
		ad_started_on INTEGER,
		local_image_path TEXT,
		local_video_path TEXT,
		original_image_url TEXT,
		video_hd_url TEXT,
		folder_id INTEGER REFERENCES folders(id) ON DELETE SET NULL,
		saved_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
		UNIQUE(ad_archive_id, carousel_index)
	);

	CREATE TABLE IF NOT EXISTS settings (
		key TEXT PRIMARY KEY,
		value TEXT NOT NULL
	);
`);

export const db = drizzle(sqlite, { schema });
export { schema };
