<script lang="ts">
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import AdGrid from '$lib/components/spy/AdGrid.svelte';
	import InlineAIButton from '$lib/components/ai/InlineAIButton.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<a href="/swipe-file" class="text-xs text-[var(--fg-3)] hover:text-[var(--fg-1)]">
		&larr; All folders
	</a>

	<div class="mt-2">
		<PageHeader eyebrow="Swipe File" title={data.folderName}>
			{#snippet actions()}
				{#if data.ads.length > 0}
					<InlineAIButton
						size="md"
						label="Find the pattern"
						prompt={`I have a folder of saved ads called "${data.folderName}". Help me spot the common creative patterns. The ad archive ids are: ${data.ads.map((a) => a.id).join(', ')}.`}
					/>
				{/if}
			{/snippet}
		</PageHeader>
	</div>

	<div class="mt-6">
		<AdGrid ads={data.ads} empty="This folder has no ads yet." />
	</div>
</div>
