<script lang="ts">
	import { copilot } from '$lib/components/copilot/copilotStore.svelte';
	import { assetUrl } from '$lib/generations';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const pillars = [
		{
			title: 'Discovery',
			desc: 'Search the ad library and spy on what is working across the market.',
			href: '/discovery',
			tint: 'var(--sage-tint)'
		},
		{
			title: 'Competitors',
			desc: 'Track competitor brands and watch their creative strategy over time.',
			href: '/competitors',
			tint: 'var(--coral-tint)'
		},
		{
			title: 'Analytics',
			desc: 'See your top performing creatives from your own Meta ad accounts.',
			href: '/analytics',
			tint: 'var(--moss-tint)'
		},
		{
			title: 'Studio',
			desc: 'Generate new ad creatives and keep every render in one place.',
			href: '/studio',
			tint: 'var(--sand-tint)'
		}
	];

	const integrations = $derived([
		{ key: 'ai', label: 'AI', on: data.integrations.ai },
		{ key: 'spreshapp', label: 'SpreshApp', on: data.integrations.spreshapp },
		{ key: 'meta', label: 'Meta Ads', on: data.integrations.meta },
		{ key: 'higgsfield', label: 'Higgsfield', on: data.integrations.higgsfield }
	]);
</script>

<div class="mx-auto max-w-5xl px-8 py-10">
	<p class="eyebrow">Open-source creative command center</p>
	<h1 class="mt-2 text-3xl">Welcome to Ad Copilot</h1>
	<p class="mt-2 max-w-2xl text-sm text-[var(--fg-2)]">
		Discover winning ads, track competitors, analyze your own creative performance, and
		generate new creatives, all in one place. Ask the copilot anything to get started.
	</p>

	<div class="mt-6 flex flex-wrap gap-2">
		{#each integrations as i (i.key)}
			<span class="hairline inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--card)] px-2.5 py-1 text-xs">
				<span
					class="h-2 w-2 rounded-full"
					class:bg-[var(--moss)]={i.on}
					class:bg-[var(--charcoal-18)]={!i.on}
				></span>
				{i.label}
				<span class="text-[var(--fg-3)]">{i.on ? 'connected' : 'off'}</span>
			</span>
		{/each}
	</div>

	<div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
		{#each pillars as p (p.title)}
			<a href={p.href} class="soft-card block p-5" style="background: {p.tint};">
				<h3 class="text-lg">{p.title}</h3>
				<p class="mt-1 text-sm text-[var(--fg-2)]">{p.desc}</p>
			</a>
		{/each}
	</div>

	{#if data.recentGenerations.length > 0}
		<div class="mt-10">
			<div class="flex items-center justify-between">
				<h2 class="text-lg">Recent generations</h2>
				<a href="/studio" class="text-xs text-[var(--fg-3)] underline">Open Studio</a>
			</div>
			<div class="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
				{#each data.recentGenerations as g (g.id)}
					{@const url = assetUrl(g)}
					<div class="soft-card aspect-square overflow-hidden">
						{#if g.status === 'completed' && url && g.type === 'image'}
							<img src={url} alt={g.prompt} class="h-full w-full object-cover" />
						{:else}
							<div class="grid h-full w-full place-items-center bg-[var(--charcoal-06)] p-1 text-center text-[10px] text-[var(--fg-3)]">
								{g.status}
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<div class="mt-10">
		<button
			class="btn-soft-accent"
			onclick={() => copilot.ask('What are my top performing ads this month?')}
		>
			Ask the copilot
		</button>
	</div>
</div>
