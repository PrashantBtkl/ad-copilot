import { redirect } from '@sveltejs/kit';
import { isAiConfigured } from '$lib/server/settings';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ url }) => {
	if (url.pathname.startsWith('/settings') || url.pathname.startsWith('/api')) {
		return {};
	}
	if (!isAiConfigured()) {
		throw redirect(302, '/settings');
	}
	return {};
};
