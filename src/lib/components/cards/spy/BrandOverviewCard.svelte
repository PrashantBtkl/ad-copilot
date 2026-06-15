<script lang="ts">
	import type { CardProps } from '../types';
	import CardShell from '../CardShell.svelte';
	import { envelopeData } from '$lib/ads';

	let { part }: CardProps = $props();

	const loading = $derived(part.state === 'input-streaming' || part.state === 'input-available');

	/* eslint-disable @typescript-eslint/no-explicit-any */
	const overview = $derived((part.output !== undefined ? envelopeData(part.output) : {}) as any);
	const triggers = $derived(
		Object.entries((overview?.emotional_triggers ?? {}) as Record<string, number>)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 6)
	);
	const painPoints = $derived(
		Object.entries((overview?.audience_pain_points ?? {}) as Record<string, number>)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 6)
	);
	/* eslint-enable @typescript-eslint/no-explicit-any */
</script>

<CardShell
	title="Brand intelligence"
	tint="var(--coral-tint)"
	{loading}
	error={part.state === 'output-error' ? (part.errorText ?? 'Tool failed') : undefined}
>
	{#if triggers.length === 0 && painPoints.length === 0}
		<p class="text-sm text-[var(--fg-3)]">No analysis data yet. Analyze the brand's ads first.</p>
	{:else}
		<div class="space-y-3">
			{#if triggers.length}
				<div>
					<p class="eyebrow">Emotional triggers</p>
					<div class="mt-1 flex flex-wrap gap-1">
						{#each triggers as [name, count] (name)}
							<span class="rounded-[var(--radius-sm)] bg-[var(--card)] px-1.5 py-0.5 text-xs">
								{name} <span class="text-[var(--fg-3)]">{count}</span>
							</span>
						{/each}
					</div>
				</div>
			{/if}
			{#if painPoints.length}
				<div>
					<p class="eyebrow">Pain points</p>
					<div class="mt-1 flex flex-wrap gap-1">
						{#each painPoints as [name, count] (name)}
							<span class="rounded-[var(--radius-sm)] bg-[var(--card)] px-1.5 py-0.5 text-xs">
								{name} <span class="text-[var(--fg-3)]">{count}</span>
							</span>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	{/if}
</CardShell>
