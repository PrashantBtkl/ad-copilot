<script lang="ts">
	import type { CardProps } from '../types';
	import CardShell from '../CardShell.svelte';
	import AdGrid from '$lib/components/spy/AdGrid.svelte';
	import { extractAds } from '$lib/ads';

	let { part }: CardProps = $props();

	const loading = $derived(part.state === 'input-streaming' || part.state === 'input-available');
	const ads = $derived(part.output !== undefined ? extractAds(part.output) : []);
</script>

<CardShell
	title="Ads ({ads.length})"
	tint="var(--sage-tint)"
	{loading}
	error={part.state === 'output-error' ? (part.errorText ?? 'Tool failed') : undefined}
>
	<AdGrid {ads} compact empty="No ads returned." />
</CardShell>
