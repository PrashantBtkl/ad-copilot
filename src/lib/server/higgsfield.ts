import { callTool, unwrapToolResult } from './mcp/clients';

export type GenStatus = 'processing' | 'completed' | 'failed';

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Walks a nested object/array, yielding every [key, value] pair. */
function* walk(node: any, key = ''): Generator<[string, any]> {
	if (node === null || node === undefined) return;
	yield [key, node];
	if (Array.isArray(node)) {
		for (const item of node) yield* walk(item, key);
	} else if (typeof node === 'object') {
		for (const [k, v] of Object.entries(node)) yield* walk(v, k);
	}
}

function findByKey(data: any, test: RegExp): string | null {
	for (const [k, v] of walk(data)) {
		if (test.test(k) && (typeof v === 'string' || typeof v === 'number')) {
			return String(v);
		}
	}
	return null;
}

function findGenerationId(data: any): string | null {
	return findByKey(data, /^(generation_?id|job_?id|task_?id|id)$/i);
}

function findStatus(data: any): GenStatus {
	const raw = (findByKey(data, /^(status|state)$/i) ?? '').toLowerCase();
	if (/(complete|success|succeed|done|ready|finish)/.test(raw)) return 'completed';
	if (/(fail|error|cancel)/.test(raw)) return 'failed';
	return 'processing';
}

function findAssetUrl(data: any): string | null {
	// Prefer keys that explicitly look like a media URL.
	for (const [k, v] of walk(data)) {
		if (typeof v === 'string' && /^https?:\/\//.test(v) && /(url|uri|asset|output|result|video|image|media)/i.test(k)) {
			return v;
		}
	}
	// Fallback: any https string pointing at a media file.
	for (const [, v] of walk(data)) {
		if (typeof v === 'string' && /^https?:\/\/\S+\.(png|jpe?g|webp|gif|mp4|webm|mov)/i.test(v)) {
			return v;
		}
	}
	return null;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface StartResult {
	generationId: string | null;
	raw: unknown;
}

export async function startGeneration(
	type: 'image' | 'video',
	prompt: string,
	model?: string
): Promise<StartResult> {
	const tool = type === 'video' ? 'generate_video' : 'generate_image';
	const args: Record<string, unknown> = { prompt };
	if (model) args.model = model;
	const res = await callTool('higgsfield', tool, args);
	if (res.isError) throw new Error('Higgsfield generation failed to start');
	const data = unwrapToolResult(res);
	return { generationId: findGenerationId(data), raw: data };
}

export interface PollResult {
	status: GenStatus;
	assetUrl: string | null;
	raw: unknown;
}

export async function pollGeneration(generationId: string): Promise<PollResult> {
	const res = await callTool('higgsfield', 'get_generation_status', {
		generation_id: generationId,
		id: generationId
	});
	const data = unwrapToolResult(res);
	return {
		status: res.isError ? 'failed' : findStatus(data),
		assetUrl: findAssetUrl(data),
		raw: data
	};
}
