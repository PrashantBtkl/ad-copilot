import type { Component } from 'svelte';
import type { CardProps } from './types';
import GenericToolCard from './GenericToolCard.svelte';
import AdGridCard from './spy/AdGridCard.svelte';
import BrandOverviewCard from './spy/BrandOverviewCard.svelte';
import BrandSearchCard from './spy/BrandSearchCard.svelte';
import TopCreativesCard from './meta/TopCreativesCard.svelte';
import GeneratedMediaCard from './higgsfield/GeneratedMediaCard.svelte';

export type CardComponent = Component<CardProps>;

/** Exact tool-name to card mapping. */
const registry: Record<string, CardComponent> = {
	// SpreshApp (Discovery / Spy)
	ad_search: AdGridCard,
	search_ads: AdGridCard,
	brand_list_active_ads: AdGridCard,
	brand_search: BrandSearchCard,
	brand_get_overview: BrandOverviewCard,

	// Meta Ads API (Creative Analytics)
	meta_get_ad_insights: TopCreativesCard,
	meta_list_campaigns: GenericToolCard,
	meta_list_ads: AdGridCard,

	// Higgsfield (Creative Studio)
	generate_image: GeneratedMediaCard,
	generate_video: GeneratedMediaCard,
	get_generation_status: GeneratedMediaCard
};

const heuristics: Array<{ includes: string[]; card: CardComponent }> = [];

export function cardFor(toolName: string): CardComponent {
	if (registry[toolName]) return registry[toolName];
	const lower = toolName.toLowerCase();
	for (const h of heuristics) {
		if (h.includes.every((k) => lower.includes(k))) return h.card;
	}
	return GenericToolCard;
}
