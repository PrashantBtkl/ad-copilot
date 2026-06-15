import type { PageServerLoad } from './$types';
import { isMetaConfigured, fetchMetaAccounts, type MetaAccount } from '$lib/server/meta-api';

export const load: PageServerLoad = async () => {
	if (!isMetaConfigured()) {
		return { configured: false, accounts: [] as MetaAccount[] };
	}
	const accounts = await fetchMetaAccounts();
	return { configured: true, accounts };
};
