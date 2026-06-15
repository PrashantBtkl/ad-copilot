import type { PageServerLoad } from './$types';
import { isConfigured } from '$lib/server/mcp/config';
import { isMetaConfigured } from '$lib/server/meta-api';
import { isAiConfigured } from '$lib/server/settings';
import { listGenerations } from '$lib/server/generations';

export const load: PageServerLoad = async () => {
	let recentGenerations: Awaited<ReturnType<typeof listGenerations>> = [];
	try {
		recentGenerations = (await listGenerations()).slice(0, 6);
	} catch {
		/* DB not ready yet */
	}

	return {
		integrations: {
			ai: isAiConfigured(),
			spreshapp: isConfigured('spreshapp'),
			meta: isMetaConfigured(),
			higgsfield: isConfigured('higgsfield')
		},
		recentGenerations
	};
};
