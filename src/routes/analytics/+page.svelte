<script lang="ts">
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import Notice from '$lib/components/shell/Notice.svelte';
	import InlineAIButton from '$lib/components/ai/InlineAIButton.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const quickActions = [
		{ label: 'Top creatives', prompt: 'Show my top performing creatives ranked by ROAS for the last 30 days.' },
		{ label: 'Spend breakdown', prompt: 'Break down my Meta ad spend by campaign for the last 30 days.' },
		{ label: 'Underperformers', prompt: 'Which of my ads are underperforming on CTR and should I pause?' }
	];
</script>

<div class="mx-auto max-w-6xl px-8 py-10">
	<PageHeader
		eyebrow="Creative Analytics"
		title="Your Meta ad accounts"
		description="Connected to Meta Ads. Ask the copilot to pull live performance data."
	/>

	<div class="mt-6 space-y-6">
		{#if !data.configured}
			<Notice
				title="Meta Ads is not connected"
				message="Go to Settings and add your Meta access token and ad account ID."
			/>
		{:else}
			<section class="hairline rounded-[var(--radius-lg)] bg-[var(--card)] p-5">
				<div class="flex items-center gap-2">
					<span class="h-2 w-2 rounded-full bg-[var(--moss)]"></span>
					<p class="text-sm font-bold">Connected</p>
				</div>
				{#if data.accounts.length > 0}
					<div class="mt-3">
						<p class="eyebrow">Ad accounts</p>
						<div class="mt-1.5 flex flex-wrap gap-1.5">
							{#each data.accounts as acct (acct.id)}
								<span class="rounded-[var(--radius-sm)] bg-[var(--charcoal-06)] px-2 py-1 text-xs">
									{acct.name ?? acct.id}
								</span>
							{/each}
						</div>
					</div>
				{/if}
			</section>

			<section>
				<h2 class="text-lg">Ask the copilot</h2>
				<p class="mt-1 text-sm text-[var(--fg-2)]">
					The copilot calls the Meta Ads CLI and renders results as cards.
				</p>
				<div class="mt-3 flex flex-wrap gap-2">
					{#each quickActions as a (a.label)}
						<InlineAIButton size="md" label={a.label} prompt={a.prompt} />
					{/each}
				</div>
				<div class="mt-4">
					<a href="/analytics/creatives" class="btn-soft-accent inline-block">
						View top performing creatives
					</a>
				</div>
			</section>
		{/if}
	</div>
</div>
