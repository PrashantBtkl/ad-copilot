import { redirect } from '@sveltejs/kit';
import { getAllSettings, setSetting, isAiConfigured, ALL_KEYS } from '$lib/server/settings';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = () => {
	return { settings: getAllSettings(), configured: isAiConfigured() };
};

export const actions: Actions = {
	save: async ({ request }) => {
		const form = await request.formData();

		for (const key of ALL_KEYS) {
			const value = form.get(key);
			if (typeof value === 'string') {
				setSetting(key, value);
			}
		}

		if (isAiConfigured()) {
			throw redirect(303, '/');
		}

		return { success: true, configured: false };
	}
};
