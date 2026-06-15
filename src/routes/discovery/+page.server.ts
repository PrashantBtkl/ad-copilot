import { isSpreshAppConfigured } from '$lib/server/spreshapp-api';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return { configured: isSpreshAppConfigured() };
};
