/** Browser-side view model for a Higgsfield generation (mirrors the
 *  `generations` SQLite table, serialized over the /api/generations endpoint). */
export interface GenerationView {
	id: number;
	type: 'image' | 'video';
	prompt: string;
	model: string | null;
	status: 'pending' | 'processing' | 'completed' | 'failed';
	assetPath: string | null;
	thumbnailPath: string | null;
	sourceUrl: string | null;
	createdAt: string | number;
}

/** Public URL for a generation's asset: the locally-saved file if present,
 *  otherwise the remote source URL as a fallback. */
export function assetUrl(g: Pick<GenerationView, 'assetPath' | 'sourceUrl'>): string | null {
	if (g.assetPath) return `/generations/${g.assetPath}`;
	return g.sourceUrl ?? null;
}

export function isTerminal(status: GenerationView['status']): boolean {
	return status === 'completed' || status === 'failed';
}
