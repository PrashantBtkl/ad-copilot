<script lang="ts">
	import type { AdView } from '$lib/ads';
	import AdCard from './AdCard.svelte';

	let {
		ads,
		compact = false,
		empty = 'No ads to show.'
	}: { ads: AdView[]; compact?: boolean; empty?: string } = $props();
</script>

{#if ads.length === 0}
	<p class="py-12 text-center text-sm text-[var(--fg-3)]">{empty}</p>
{:else}
	<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
		{#each ads as ad, i (ad.id + '_' + i)}
			<AdCard {ad} {compact} />
		{/each}
	</div>
{/if}
