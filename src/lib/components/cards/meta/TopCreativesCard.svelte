<script lang="ts">
	import type { CardProps } from '../types';
	import CardShell from '../CardShell.svelte';
	import CreativeRankList from '$lib/components/analytics/CreativeRankList.svelte';
	import { extractCreatives, rankCreatives } from '$lib/analytics';

	let { part }: CardProps = $props();

	const loading = $derived(part.state === 'input-streaming' || part.state === 'input-available');
	const creatives = $derived(
		part.output !== undefined ? rankCreatives(extractCreatives(part.output), 'spend') : []
	);
</script>

<CardShell
	title="Top creatives"
	tint="var(--moss-tint)"
	{loading}
	error={part.state === 'output-error' ? (part.errorText ?? 'Tool failed') : undefined}
>
	<CreativeRankList {creatives} highlight="spend" limit={6} />
</CardShell>
