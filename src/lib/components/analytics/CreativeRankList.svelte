<script lang="ts">
	import { formatMetric, type CreativeRow, type RankMetric } from '$lib/analytics';

	let {
		creatives,
		highlight = 'spend',
		limit = 10
	}: { creatives: CreativeRow[]; highlight?: RankMetric; limit?: number } = $props();

	const rows = $derived(creatives.slice(0, limit));

	const metricMeta: Record<RankMetric, { label: string; kind: 'currency' | 'number' | 'percent' }> = {
		spend: { label: 'Spend', kind: 'currency' },
		roas: { label: 'ROAS', kind: 'number' },
		ctr: { label: 'CTR', kind: 'percent' },
		impressions: { label: 'Impr.', kind: 'number' },
		clicks: { label: 'Clicks', kind: 'number' }
	};

	function val(c: CreativeRow, m: RankMetric): string {
		if (m === 'roas') return c.roas !== undefined ? formatMetric(c.roas, 'ratio') : '—';
		return formatMetric(c[m], metricMeta[m].kind);
	}
</script>

{#if rows.length === 0}
	<p class="py-8 text-center text-sm text-[var(--fg-3)]">No creative data.</p>
{:else}
	<ol class="space-y-2">
		{#each rows as c, i (c.id)}
			<li class="hairline flex items-center gap-3 rounded-[var(--radius-md)] bg-[var(--card)] p-2.5">
				<span
					class="grid h-7 w-7 shrink-0 place-items-center rounded-[var(--radius-sm)] text-xs font-bold"
					class:bg-[var(--moss)]={i === 0}
					class:bg-[var(--charcoal-06)]={i !== 0}
				>
					{i + 1}
				</span>
				{#if c.thumbnailUrl}
					<img
						src={c.thumbnailUrl}
						alt={c.name ?? 'Creative'}
						class="h-12 w-12 shrink-0 rounded-[var(--radius-sm)] object-cover"
					/>
				{:else}
					<div class="grid h-12 w-12 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--charcoal-06)] text-[10px] text-[var(--fg-3)]">
						Ad
					</div>
				{/if}
				<div class="min-w-0 flex-1">
					<p class="truncate text-sm font-bold">{c.name ?? c.id}</p>
					<div class="mt-1 flex flex-wrap gap-1.5">
						{#each ['spend', 'roas', 'ctr', 'impressions'] as const as m (m)}
							<span
								class="rounded-[var(--radius-sm)] px-1.5 py-0.5 text-[10px]"
								class:bg-[var(--moss-tint)]={m === highlight}
								class:bg-[var(--charcoal-06)]={m !== highlight}
							>
								<span class="text-[var(--fg-3)]">{metricMeta[m].label}</span>
								{val(c, m)}
							</span>
						{/each}
					</div>
				</div>
			</li>
		{/each}
	</ol>
{/if}
