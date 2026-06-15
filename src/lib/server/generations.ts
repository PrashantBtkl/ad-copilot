import { existsSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { eq, desc } from 'drizzle-orm';
import { env } from '$env/dynamic/private';
import { db } from './db';
import { generations, type Generation } from './db/schema';
import { startGeneration, pollGeneration } from './higgsfield';

const DATA_DIR = env.DATA_DIR ?? './data';
export const GENERATIONS_DIR = join(DATA_DIR, 'generations');

function ensureDir() {
	if (!existsSync(GENERATIONS_DIR)) mkdirSync(GENERATIONS_DIR, { recursive: true });
}

function extFor(url: string, type: 'image' | 'video'): string {
	const m = url.split('?')[0].match(/\.([a-z0-9]{2,4})$/i);
	if (m) return m[1].toLowerCase();
	return type === 'video' ? 'mp4' : 'png';
}

export async function listGenerations(): Promise<Generation[]> {
	return db.select().from(generations).orderBy(desc(generations.createdAt));
}

export async function getGeneration(id: number): Promise<Generation | undefined> {
	const rows = await db.select().from(generations).where(eq(generations.id, id));
	return rows[0];
}

export async function createGeneration(
	type: 'image' | 'video',
	prompt: string,
	model?: string
): Promise<Generation> {
	const started = await startGeneration(type, prompt, model);
	const inserted = await db
		.insert(generations)
		.values({
			type,
			prompt,
			model: model ?? null,
			mcpGenerationId: started.generationId,
			status: 'processing'
		})
		.returning();
	return inserted[0];
}

async function downloadAsset(url: string, id: number, type: 'image' | 'video'): Promise<string> {
	ensureDir();
	const res = await fetch(url);
	if (!res.ok) throw new Error(`asset download failed (${res.status})`);
	const buffer = Buffer.from(await res.arrayBuffer());
	const filename = `${id}.${extFor(url, type)}`;
	await writeFile(join(GENERATIONS_DIR, filename), buffer);
	return filename;
}

/** Polls Higgsfield for a still-processing generation and, once complete,
 *  downloads its asset locally and records the path. */
export async function refreshGeneration(id: number): Promise<Generation | undefined> {
	const row = await getGeneration(id);
	if (!row) return undefined;
	if (row.status === 'completed' || row.status === 'failed') return row;
	if (!row.mcpGenerationId) return row;

	let result;
	try {
		result = await pollGeneration(row.mcpGenerationId);
	} catch (err) {
		console.error(`[generations] poll failed for ${id}:`, err);
		return row;
	}

	const patch: Partial<Generation> = { status: result.status };
	if (result.assetUrl) patch.sourceUrl = result.assetUrl;

	if (result.status === 'completed' && result.assetUrl) {
		try {
			patch.assetPath = await downloadAsset(result.assetUrl, id, row.type);
		} catch (err) {
			console.error(`[generations] asset download failed for ${id}:`, err);
			patch.status = 'failed';
		}
	}

	await db.update(generations).set(patch).where(eq(generations.id, id));
	return getGeneration(id);
}
