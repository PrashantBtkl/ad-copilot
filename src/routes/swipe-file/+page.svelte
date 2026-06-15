<script lang="ts">
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<PageHeader
		eyebrow="Swipe File"
		title="Saved ad folders"
		description="Ads you have saved from the Facebook Ads Library, organized into folders."
	/>

	<div class="mt-6">
		{#if data.folders.length === 0}
			<p class="py-12 text-center text-sm text-[var(--fg-3)]">
				No folders yet. Use the Chrome extension to save ads and they will appear here.
			</p>
		{:else}
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each data.folders as folder (folder.id)}
					<a href="/swipe-file/{folder.id}" class="soft-card block p-5">
						<div class="flex items-center gap-2">
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
								<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
							</svg>
							<h3 class="truncate text-base">{folder.name}</h3>
						</div>
						{#if folder.description}
							<p class="mt-2 line-clamp-2 text-xs text-[var(--fg-2)]">{folder.description}</p>
						{/if}
					</a>
				{/each}
			</div>
		{/if}
	</div>
</div>
