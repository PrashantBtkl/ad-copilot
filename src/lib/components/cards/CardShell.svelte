<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		tint = 'var(--card)',
		loading = false,
		error,
		children
	}: {
		title: string;
		tint?: string;
		loading?: boolean;
		error?: string;
		children?: Snippet;
	} = $props();
</script>

<div class="hairline overflow-hidden rounded-[var(--radius-lg)]" style="background: {tint};">
	<div class="flex items-center gap-2 border-b border-[var(--charcoal-08)] px-4 py-2">
		<span class="eyebrow">{title}</span>
		{#if loading}
			<span class="ml-auto h-3 w-3 animate-spin rounded-full border-2 border-[var(--charcoal-18)] border-t-[var(--charcoal)]"></span>
		{/if}
	</div>
	<div class="p-4">
		{#if error}
			<p class="text-sm text-[var(--coral)]">{error}</p>
		{:else if loading}
			<div class="space-y-2">
				<div class="h-3 w-2/3 animate-pulse rounded bg-[var(--charcoal-08)]"></div>
				<div class="h-3 w-1/2 animate-pulse rounded bg-[var(--charcoal-08)]"></div>
			</div>
		{:else}
			{@render children?.()}
		{/if}
	</div>
</div>
