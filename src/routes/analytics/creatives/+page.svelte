<script lang="ts">
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import Notice from '$lib/components/shell/Notice.svelte';
	import InlineAIButton from '$lib/components/ai/InlineAIButton.svelte';
	import CreativeRankList from '$lib/components/analytics/CreativeRankList.svelte';
	import MetricBarChart from '$lib/components/analytics/MetricBarChart.svelte';
	import { rankCreatives, type RankMetric } from '$lib/analytics';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let metric = $state<RankMetric>('spend');
	const metrics: { value: RankMetric; label: string }[] = [
		{ value: 'spend', label: 'Spend' },
		{ value: 'roas', label: 'ROAS' },
		{ value: 'ctr', label: 'CTR' },
		{ value: 'impressions', label: 'Impressions' }
	];

	const ranked = $derived(data.creatives ? rankCreatives(data.creatives, metric) : []);
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<a href="/analytics" class="text-xs text-[var(--fg-3)] hover:text-[var(--fg-1)]">
		&larr; Analytics
	</a>

	<div class="mt-2">
		<PageHeader
			eyebrow="Creative Analytics"
			title="Top performing creatives"
			description={data.accountName
				? `Account: ${data.accountName}`
				: 'Your best creatives, ranked by the metric that matters.'}
		>
			{#snippet actions()}
				<InlineAIButton
					size="md"
					label="Explain the winners"
					prompt={`Look at my top performing creatives ranked by ${metric} and explain what these winning ads have in common.`}
				/>
			{/snippet}
		</PageHeader>
	</div>

	<div class="mt-6">
		{#if !data.configured}
			<Notice
				title="Meta Ads is not connected"
				message="Go to Settings and add your Meta access token and ad account ID to load creative performance."
			/>
		{:else if !data.creatives || data.creatives.length === 0}
			<Notice
				title="No creative data loaded"
				message="The copilot can pull this for you with full control over date range and account."
			/>
			<div class="mt-4">
				<InlineAIButton
					size="md"
					label="Pull my top creatives"
					prompt="Pull my top performing creatives from Meta Ads, ranked by ROAS, for the last 30 days."
				/>
			</div>
		{:else}
			<div class="mb-4 flex flex-wrap gap-1.5">
				{#each metrics as m (m.value)}
					<button
						class="rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-bold transition-colors"
						class:bg-[var(--charcoal)]={metric === m.value}
						class:text-[var(--cream)]={metric === m.value}
						class:bg-[var(--charcoal-06)]={metric !== m.value}
						onclick={() => (metric = m.value)}
					>
						{m.label}
					</button>
				{/each}
			</div>

			<div class="hairline rounded-[var(--radius-lg)] bg-[var(--card)] p-5">
				<p class="eyebrow">Ranked by {metric}</p>
				<div class="mt-3">
					<MetricBarChart creatives={ranked} {metric} />
				</div>
			</div>

			<div class="mt-4">
				<CreativeRankList creatives={ranked} highlight={metric} limit={12} />
			</div>
		{/if}
	</div>
</div>
