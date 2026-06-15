import type { PageServerLoad } from './$types';
import { getFollowedBrands, isSpreshAppConfigured } from '$lib/server/spreshapp-api';

export const load: PageServerLoad = async () => {
	const configured = isSpreshAppConfigured();
	if (!configured) return { configured, followedBrands: [] };
	const followedBrands = await getFollowedBrands().catch(() => []);
	return { configured, followedBrands };
};
