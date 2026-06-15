import type { PageServerLoad } from './$types';
import { isMetaConfigured, fetchMetaAccounts, fetchTopCreatives } from '$lib/server/meta-api';
import type { CreativeRow } from '$lib/analytics';

export const load: PageServerLoad = async () => {
	if (!isMetaConfigured()) {
		return { configured: false, creatives: null as CreativeRow[] | null, accountName: null };
	}
	const accounts = await fetchMetaAccounts();
	const account = accounts[0];
	const creatives = account ? await fetchTopCreatives() : null;
	return {
		configured: true,
		creatives,
		accountName: account?.name ?? account?.id ?? null
	};
};
