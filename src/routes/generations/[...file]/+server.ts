import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { GENERATIONS_DIR } from '$lib/server/generations';

const TYPES: Record<string, string> = {
	png: 'image/png',
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	webp: 'image/webp',
	gif: 'image/gif',
	mp4: 'video/mp4',
	webm: 'video/webm',
	mov: 'video/quicktime'
};

/** Serves locally-stored Higgsfield generation assets. */
export const GET: RequestHandler = async ({ params }) => {
	// basename strips any path-traversal segments.
	const name = basename(params.file ?? '');
	if (!name) throw error(404, 'Not found');

	const path = join(GENERATIONS_DIR, name);
	if (!existsSync(path)) throw error(404, 'Not found');

	const ext = name.split('.').pop()?.toLowerCase() ?? '';
	const data = await readFile(path);
	return new Response(new Uint8Array(data), {
		headers: {
			'Content-Type': TYPES[ext] ?? 'application/octet-stream',
			'Cache-Control': 'public, max-age=31536000, immutable'
		}
	});
};
