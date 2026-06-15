<script lang="ts">
	import type { CardProps } from '../types';
	import CardShell from '../CardShell.svelte';
	import { extractBrands } from '$lib/ads';

	let { part }: CardProps = $props();

	const loading = $derived(part.state === 'input-streaming' || part.state === 'input-available');
	const brands = $derived(part.output !== undefined ? extractBrands(part.output) : []);
</script>

<CardShell
	title="Brands ({brands.length})"
	{loading}
	error={part.state === 'output-error' ? (part.errorText ?? 'Tool failed') : undefined}
>
	{#if brands.length === 0}
		<p class="text-sm text-[var(--fg-3)]">No brands found.</p>
	{:else}
		<ul class="space-y-1">
			{#each brands as brand (brand.pageId)}
				<li>
					<a
						href="/competitors/{brand.pageId}"
						class="flex items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 hover:bg-[var(--charcoal-06)]"
					>
						{#if brand.imageUrl}
							<img src={brand.imageUrl} alt={brand.name} class="h-7 w-7 rounded-full object-cover" />
						{/if}
						<span class="truncate text-sm font-bold">{brand.name}</span>
						{#if brand.category}
							<span class="ml-auto truncate text-xs text-[var(--fg-3)]">{brand.category}</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</CardShell>
