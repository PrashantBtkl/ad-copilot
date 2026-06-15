<script lang="ts">
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import Notice from '$lib/components/shell/Notice.svelte';
	import AdGrid from '$lib/components/spy/AdGrid.svelte';
	import InlineAIButton from '$lib/components/ai/InlineAIButton.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const triggers = $derived(
		Object.entries(data.overview?.emotional_triggers ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 8)
	);
	const painPoints = $derived(
		Object.entries(data.overview?.audience_pain_points ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 8)
	);
	const hasOverview = $derived(
		triggers.length > 0 ||
			painPoints.length > 0 ||
			(data.overview?.problem_solution?.length ?? 0) > 0
	);
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<a href="/competitors" class="text-xs text-[var(--fg-3)] hover:text-[var(--fg-1)]">
		&larr; All competitors
	</a>

	<div class="mt-2">
		<PageHeader eyebrow="Competitor" title={data.brandName}>
			{#snippet actions()}
				<InlineAIButton
					size="md"
					label="Run full research"
					prompt={`Run the full competitor research flow for the brand with page_id ${data.pageId}. Follow the brand, then summarize its active ads, audience personas, and creative angles.`}
				/>
			{/snippet}
		</PageHeader>
	</div>

	<div class="mt-6 space-y-8">
		{#if !data.configured}
			<Notice
				title="SpreshApp is not connected"
				message="Go to Settings and add your SpreshApp MCP URL and token to research competitors."
			/>
		{:else}
			{#if hasOverview}
				<section>
					<h2 class="text-lg">Brand intelligence</h2>
					<div class="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
						{#if triggers.length > 0}
							<div class="hairline rounded-[var(--radius-lg)] bg-[var(--card)] p-4">
								<p class="eyebrow">Emotional triggers</p>
								<div class="mt-2 flex flex-wrap gap-1.5">
									{#each triggers as [name, count] (name)}
										<span class="rounded-[var(--radius-sm)] bg-[var(--coral-tint)] px-2 py-0.5 text-xs">
											{name} <span class="text-[var(--fg-3)]">{count}</span>
										</span>
									{/each}
								</div>
							</div>
						{/if}
						{#if painPoints.length > 0}
							<div class="hairline rounded-[var(--radius-lg)] bg-[var(--card)] p-4">
								<p class="eyebrow">Audience pain points</p>
								<div class="mt-2 flex flex-wrap gap-1.5">
									{#each painPoints as [name, count] (name)}
										<span class="rounded-[var(--radius-sm)] bg-[var(--sage-tint)] px-2 py-0.5 text-xs">
											{name} <span class="text-[var(--fg-3)]">{count}</span>
										</span>
									{/each}
								</div>
							</div>
						{/if}
					</div>
					{#if data.overview?.problem_solution?.length}
						<div class="mt-4 hairline rounded-[var(--radius-lg)] bg-[var(--card)] p-4">
							<p class="eyebrow">Problem / solution patterns</p>
							<ul class="mt-2 space-y-2">
								{#each data.overview.problem_solution.slice(0, 5) as ps, i (i)}
									<li class="text-xs">
										<span class="font-bold">Problem:</span> {ps.problem_statement}<br />
										<span class="font-bold">Solution:</span> {ps.solution_presentation}
									</li>
								{/each}
							</ul>
						</div>
					{/if}
				</section>
			{:else}
				<Notice
					title="No brand intelligence yet"
					message="Use 'Run full research' to follow this brand and build its audience and creative breakdown."
				/>
			{/if}

			<section>
				<h2 class="text-lg">Active ads</h2>
				<p class="mt-1 text-sm text-[var(--fg-2)]">
					Sorted by longest-running first, the best signal of what is working.
				</p>
				<div class="mt-3">
					{#if data.adsError}
						<Notice kind="error" title="Could not load active ads" message={data.adsError} />
					{:else}
						<AdGrid ads={data.ads} empty="No active ads found for this brand." />
					{/if}
				</div>
			</section>
		{/if}
	</div>
</div>
